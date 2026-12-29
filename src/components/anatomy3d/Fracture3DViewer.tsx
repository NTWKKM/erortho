import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Link2,
  Maximize2,
  MoveUpRight,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  Wrench,
} from 'lucide-react';
import type { FractureId, PatientGroup } from '../../types/fracture';
import { compute2DArrowSvgGeometry } from '../../utils/forceArrowMath';
import { getFracture3DConfig } from './fractureConfigs';
import {
  Fracture3DScene,
  type ForceArrowMeta,
  type ProjectedForceArrow,
  type ProjectedLabel,
} from './Fracture3DScene';
import {
  FIXATION_LABELS,
  type AnatomyLabelAnchor,
  type CameraPreset,
  type RenderMode,
} from './types';

export interface Fracture3DViewerProps {
  fractureId: FractureId;
  subtypeId: string;
  subtypeName: string;
  patientGroup: PatientGroup;
  isDark: boolean;
  compact?: boolean;
  /** Optional camera preset auto-synced to the active X-ray film projection (AP / Lat / Obl) */
  syncedCameraPreset?: CameraPreset;
  /** Whether camera sync with the radiograph projection is active */
  syncView?: boolean;
  /** Callback to toggle camera sync with the radiograph projection */
  onToggleSyncView?: () => void;
  onExpandFullscreen?: () => void;
  /** Whether a clinical radiograph is available for the X-ray tab fallback message */
  hasXray?: boolean;
  className?: string;
}

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'orbit', label: '3D' },
  { id: 'ap', label: 'AP' },
  { id: 'lateral', label: 'Lat' },
  { id: 'oblique', label: 'Obl' },
];

const RENDER_MODES: { id: RenderMode; label: string }[] = [
  { id: 'anatomical', label: 'Bone' },
  { id: 'cutaway', label: 'Cutaway' },
  { id: 'xray', label: 'X-ray' },
];

const TONE_CLASS: Record<string, string> = {
  anatomy: 'border-tone-anatomy/45 bg-tone-anatomy-bg text-tone-anatomy',
  fracture: 'border-tone-fracture/55 bg-tone-fracture-bg text-tone-fracture',
  risk: 'border-tone-risk/55 bg-tone-risk-bg text-tone-risk',
  force: 'border-tone-risk/65 bg-tone-risk-bg text-tone-risk',
  physis: 'border-tone-physis/55 bg-tone-physis-bg text-tone-physis',
  artery: 'border-tone-artery/55 bg-tone-artery-bg text-tone-artery',
  nerve: 'border-tone-nerve/55 bg-tone-nerve-bg text-tone-nerve',
};

const TONE_STROKE: Record<string, string> = {
  anatomy: 'var(--color-tone-anatomy)',
  fracture: 'var(--color-tone-fracture)',
  risk: 'var(--color-tone-risk)',
  force: 'var(--color-tone-risk)',
  physis: 'var(--color-tone-physis)',
  artery: 'var(--color-tone-artery)',
  nerve: 'var(--color-tone-nerve)',
};

function relaxColumnY(
  items: Array<{ id: string; y: number }>,
  minY: number,
  maxY: number,
  minGap: number,
): Map<string, number> {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  const ys = sorted.map((it) => Math.max(minY, Math.min(maxY, it.y)));

  // Push downward to resolve overlaps
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] - ys[i - 1] < minGap) {
      ys[i] = ys[i - 1] + minGap;
    }
  }
  // If bottom overflowed, push back upward
  if (ys.length > 0 && ys[ys.length - 1] > maxY) {
    ys[ys.length - 1] = maxY;
    for (let i = ys.length - 2; i >= 0; i--) {
      if (ys[i + 1] - ys[i] < minGap) {
        ys[i] = Math.max(minY, ys[i + 1] - minGap);
      }
    }
  }

  const out = new Map<string, number>();
  for (let i = 0; i < sorted.length; i++) {
    out.set(sorted[i].id, ys[i]);
  }
  return out;
}

export function Fracture3DViewer({
  fractureId,
  subtypeId,
  subtypeName,
  patientGroup,
  isDark,
  compact = false,
  syncedCameraPreset,
  syncView,
  onToggleSyncView,
  onExpandFullscreen,
  hasXray = true,
  className = '',
}: Fracture3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const controlsBtnRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();
  const sceneRef = useRef<Fracture3DScene | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const lineElsRef = useRef<Record<string, SVGPolylineElement | null>>({});
  const dotElsRef = useRef<Record<string, SVGCircleElement | null>>({});
  const forceGroupRefs = useRef<Record<string, SVGGElement | null>>({});
  const forceHaloRefs = useRef<Record<string, SVGLineElement | null>>({});
  const forceShaftRefs = useRef<Record<string, SVGLineElement | null>>({});
  const forceHeadRefs = useRef<Record<string, SVGPolygonElement | null>>({});
  const forceDotRefs = useRef<Record<string, SVGCircleElement | null>>({});

  const DEFAULT_DISPLACEMENT = 60;
  const DEFAULT_FRACTURE_GAP = 60;

  const [renderMode, setRenderMode] = useState<RenderMode>('anatomical');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(syncedCameraPreset ?? 'ap');
  const [displacement, setDisplacement] = useState<number>(DEFAULT_DISPLACEMENT);
  const [fractureGap, setFractureGap] = useState<number>(DEFAULT_FRACTURE_GAP);
  const [showLabels, setShowLabels] = useState<boolean>(false);
  const [showForces, setShowForces] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(false);
  const [showFixation, setShowFixation] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [sceneEpoch, setSceneEpoch] = useState<number>(0);
  const [anatomySource, setAnatomySource] = useState<'real' | 'procedural'>('procedural');
  const [liveLabels, setLiveLabels] = useState<AnatomyLabelAnchor[]>([]);
  const [liveForces, setLiveForces] = useState<ForceArrowMeta[]>([]);

  const { topicConfig, subtypeProfile } = useMemo(
    () => getFracture3DConfig(fractureId, subtypeId),
    [fractureId, subtypeId],
  );

  // Create Three.js scene once per mount
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let scene: Fracture3DScene | null = null;
    try {
      scene = new Fracture3DScene(el, {
        isDark,
        onWebGLContextLost: () => setWebglError(true),
        onWebGLContextRestored: () => setWebglError(false),
        onAnatomySourceChange: (src) => setAnatomySource(src),
        onLabelsChange: (labels) => setLiveLabels(labels),
        onForcesChange: (forces) => setLiveForces(forces),
        onProjectedForces: (projectedForces: ProjectedForceArrow[]) => {
          const w = el.clientWidth;
          const h = el.clientHeight;
          if (w <= 0 || h <= 0) return;

          for (const item of projectedForces) {
            const grp = forceGroupRefs.current[item.id];
            const halo = forceHaloRefs.current[item.id];
            const shaft = forceShaftRefs.current[item.id];
            const head = forceHeadRefs.current[item.id];
            const dot = forceDotRefs.current[item.id];
            if (!grp) continue;

            const inBounds =
              item.visible &&
              item.contactX >= -40 &&
              item.contactX <= w + 40 &&
              item.contactY >= -40 &&
              item.contactY <= h + 40;

            if (!inBounds) {
              grp.style.opacity = '0';
              continue;
            }

            grp.style.opacity = '1';
            if (dot) {
              dot.setAttribute('cx', item.contactX.toFixed(1));
              dot.setAttribute('cy', item.contactY.toFixed(1));
            }

            const g = compute2DArrowSvgGeometry(
              item.tailX,
              item.tailY,
              item.tipX,
              item.tipY,
              { headLength: 8.5, headHalfWidth: 3.1, minDrawablePx: 9 },
            );

            if (g.drawable) {
              const x1 = g.shaftX1.toFixed(1);
              const y1 = g.shaftY1.toFixed(1);
              const x2 = g.shaftX2.toFixed(1);
              const y2 = g.shaftY2.toFixed(1);
              if (halo) {
                halo.style.opacity = '0.58';
                halo.setAttribute('x1', x1);
                halo.setAttribute('y1', y1);
                halo.setAttribute('x2', x2);
                halo.setAttribute('y2', y2);
              }
              if (shaft) {
                shaft.style.opacity = '1';
                shaft.setAttribute('x1', x1);
                shaft.setAttribute('y1', y1);
                shaft.setAttribute('x2', x2);
                shaft.setAttribute('y2', y2);
              }
              if (head) {
                head.style.opacity = '1';
                head.setAttribute('points', g.headPoints);
              }
            } else {
              if (halo) halo.style.opacity = '0';
              if (shaft) shaft.style.opacity = '0';
              if (head) head.style.opacity = '0';
            }
          }
        },
        onProjectedLabels: (projected: ProjectedLabel[]) => {
          const w = el.clientWidth;
          const h = el.clientHeight;
          if (w <= 0 || h <= 0) return;

          const padX = 8;
          const minY = 44;
          const maxY = Math.max(minY + 20, h - 72);
          const minGap = 23;

          const leftCol: ProjectedLabel[] = [];
          const rightCol: ProjectedLabel[] = [];

          for (const item of projected) {
            const inBounds =
              item.visible && item.x >= -10 && item.x <= w + 10 && item.y >= 10 && item.y <= h - 10;
            if (!inBounds) {
              const node = labelElsRef.current[item.id];
              const line = lineElsRef.current[item.id];
              const dot = dotElsRef.current[item.id];
              if (node) node.style.opacity = '0';
              if (line) line.style.opacity = '0';
              if (dot) dot.style.opacity = '0';
              continue;
            }
            if (item.x < w * 0.5) leftCol.push(item);
            else rightCol.push(item);
          }

          const leftYs = relaxColumnY(leftCol, minY, maxY, minGap);
          const rightYs = relaxColumnY(rightCol, minY, maxY, minGap);

          const placeItem = (item: ProjectedLabel, isLeft: boolean, labelY: number) => {
            const node = labelElsRef.current[item.id];
            const line = lineElsRef.current[item.id];
            const dot = dotElsRef.current[item.id];
            if (!node) return;

            const pillW = node.offsetWidth || 68;
            const pillEdgeX = isLeft ? padX + pillW : w - padX - pillW;
            const elbowX = isLeft
              ? Math.min(item.x, pillEdgeX + 12)
              : Math.max(item.x, pillEdgeX - 12);

            node.style.opacity = '1';
            node.style.transform = isLeft
              ? `translate3d(${padX}px, ${labelY.toFixed(1)}px, 0) translate(0, -50%)`
              : `translate3d(${(w - padX).toFixed(1)}px, ${labelY.toFixed(1)}px, 0) translate(-100%, -50%)`;

            if (line) {
              line.style.opacity = '0.82';
              line.setAttribute(
                'points',
                `${item.x.toFixed(1)},${item.y.toFixed(1)} ${elbowX.toFixed(1)},${labelY.toFixed(1)} ${pillEdgeX.toFixed(1)},${labelY.toFixed(1)}`,
              );
            }
            if (dot) {
              dot.style.opacity = '0.95';
              dot.setAttribute('cx', item.x.toFixed(1));
              dot.setAttribute('cy', item.y.toFixed(1));
            }
          };

          for (const item of leftCol) {
            placeItem(item, true, leftYs.get(item.id) ?? item.y);
          }
          for (const item of rightCol) {
            placeItem(item, false, rightYs.get(item.id) ?? item.y);
          }
        },
      });
      sceneRef.current = scene;
      if (sceneEpoch > 0) {
        scene.setRenderMode(renderMode);
        scene.setDisplacement(displacement / 100);
        scene.setFractureGap(fractureGap / 100);
        scene.setShowFixation(showFixation);
        scene.setShowForces(showForces);
        scene.setFracture(topicConfig, subtypeProfile);
        scene.setCameraPreset(cameraPreset, true);
      }
      setWebglError(false);
    } catch {
      setWebglError(true);
    }

    return () => {
      scene?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneEpoch]);

  // Pause 3D render loop when scrolled off-screen to avoid unnecessary GPU/CPU work
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        sceneRef.current?.setPaused(!entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [sceneEpoch]);

  // Sync theme
  useEffect(() => {
    sceneRef.current?.setTheme(isDark);
  }, [isDark]);

  const syncedPresetRef = useRef<CameraPreset | undefined>(syncedCameraPreset);
  syncedPresetRef.current = syncedCameraPreset;

  // Sync active fracture topic & subtype
  useEffect(() => {
    const initialPreset = syncedPresetRef.current ?? 'ap';
    setShowFixation(false);
    setDisplacement(DEFAULT_DISPLACEMENT);
    setFractureGap(DEFAULT_FRACTURE_GAP);
    setCameraPreset(initialPreset);
    const scene = sceneRef.current;
    if (!scene) return;
    scene.setShowFixation(false);
    scene.setDisplacement(DEFAULT_DISPLACEMENT / 100);
    scene.setFractureGap(DEFAULT_FRACTURE_GAP / 100);
    scene.setFracture(topicConfig, subtypeProfile);
    scene.setCameraPreset(initialPreset, true);
  }, [topicConfig, subtypeProfile]);

  // Follow synced X-ray projection when user switches radiograph film view pills
  useEffect(() => {
    if (!syncedCameraPreset) return;
    setCameraPreset(syncedCameraPreset);
    sceneRef.current?.setCameraPreset(syncedCameraPreset);
  }, [syncedCameraPreset]);

  useEffect(() => {
    sceneRef.current?.setRenderMode(renderMode);
  }, [renderMode]);

  useEffect(() => {
    sceneRef.current?.setDisplacement(displacement / 100);
  }, [displacement]);

  useEffect(() => {
    sceneRef.current?.setFractureGap(fractureGap / 100);
  }, [fractureGap]);

  useEffect(() => {
    sceneRef.current?.setShowFixation(showFixation);
  }, [showFixation]);

  useEffect(() => {
    sceneRef.current?.setShowForces(showForces);
  }, [showForces]);

  // Close Controls popover on Escape (restoring focus) or outside click
  useEffect(() => {
    if (!showControls) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!controlsRef.current?.contains(document.activeElement)) {
          return;
        }
        event.stopPropagation();
        setShowControls(false);
        controlsBtnRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      if (target instanceof Node && controlsRef.current && !controlsRef.current.contains(target)) {
        setShowControls(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [showControls]);

  function handleCamera(preset: CameraPreset) {
    setCameraPreset(preset);
    sceneRef.current?.setCameraPreset(preset);
  }

  function handleReset() {
    const targetPreset = syncedCameraPreset ?? 'ap';
    setCameraPreset(targetPreset);
    setShowFixation(false);
    setDisplacement(DEFAULT_DISPLACEMENT);
    setFractureGap(DEFAULT_FRACTURE_GAP);
    sceneRef.current?.setCameraPreset(targetPreset);
  }

  const fixationAvailable = subtypeProfile.fixation !== 'none';

  return (
    <div
      data-testid="fracture-3d-viewer"
      data-anatomy-source={anatomySource}
      data-camera-preset={cameraPreset}
      data-displacement={showFixation ? 0 : displacement}
      data-gap={showFixation ? 0 : fractureGap}
      data-show-forces={showForces && !showFixation}
      className={`relative flex flex-col overflow-hidden rounded-control border border-rule bg-gradient-to-b from-stage-from via-stage-via to-stage-to ${
        compact ? 'aspect-[4/3] min-h-[290px]' : 'aspect-[4/3] min-h-[340px]'
      } ${className}`}
      aria-label={`Interactive 3D living anatomy model of ${subtypeName}`}
    >
      {/* WebGL Mount */}
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* WebGL Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-paper-3 p-4 text-center">
          <p className="text-xs font-medium text-ink">
            WebGL 3D view is unavailable on this browser/device.
          </p>
          <p className="text-xs text-muted">
            {hasXray
              ? `Switch to the X-ray tab to inspect the clinical radiograph for ${subtypeName}.`
              : `No radiograph is attached for ${subtypeName}. Retry the 3D view or try another browser or device.`}
          </p>
          <button
            type="button"
            onClick={() => setSceneEpoch((n) => n + 1)}
            className="mt-1 rounded-control border border-rule bg-paper-2 px-3 py-1 text-xs font-medium text-ink transition-colors hover:bg-paper-4"
          >
            Retry 3D view
          </button>
        </div>
      )}

      {/* Slim 2D SVG Deforming Force Arrows (Fragment-Locked in 3D Space) */}
      {showForces && !showFixation && !webglError && liveForces.length > 0 && (
        <svg
          data-testid="force-arrows-2d-svg"
          className="pointer-events-none absolute inset-0 z-[9] h-full w-full overflow-hidden"
          aria-hidden="true"
        >
          {liveForces.map((force) => {
            const color =
              force.kind === 'impact'
                ? 'var(--color-status-op)'
                : 'var(--color-tone-risk)';
            const isImpact = force.kind === 'impact';
            return (
              <g
                key={force.id}
                ref={(el) => {
                  forceGroupRefs.current[force.id] = el;
                }}
                style={{ opacity: 0, transition: 'opacity 140ms ease' }}
              >
                <line
                  ref={(el) => {
                    forceHaloRefs.current[force.id] = el;
                  }}
                  stroke="var(--color-paper-2)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <line
                  ref={(el) => {
                    forceShaftRefs.current[force.id] = el;
                  }}
                  stroke={color}
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
                <polygon
                  ref={(el) => {
                    forceHeadRefs.current[force.id] = el;
                  }}
                  fill={color}
                  stroke="var(--color-paper-2)"
                  strokeWidth="0.65"
                  strokeLinejoin="round"
                />
                <circle
                  ref={(el) => {
                    forceDotRefs.current[force.id] = el;
                  }}
                  r={isImpact ? '2.6' : '2.1'}
                  fill={isImpact ? 'none' : color}
                  stroke={isImpact ? color : 'var(--color-paper-2)'}
                  strokeWidth={isImpact ? '1.35' : '0.9'}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Projected 3D Callout Labels with Hairline Leaders */}
      {showLabels && !webglError && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
            {(liveLabels.length > 0 ? liveLabels : topicConfig.labels).map((lbl) => {
              const stroke = TONE_STROKE[lbl.tone] ?? TONE_STROKE.anatomy;
              return (
                <g key={`leader-${lbl.id}`}>
                  <polyline
                    ref={(el) => {
                      lineElsRef.current[lbl.id] = el;
                    }}
                    fill="none"
                    stroke={stroke}
                    strokeWidth="1.15"
                    strokeDasharray="3 2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ opacity: 0, transition: 'opacity 150ms ease' }}
                  />
                  <circle
                    ref={(el) => {
                      dotElsRef.current[lbl.id] = el;
                    }}
                    r="2.4"
                    fill={stroke}
                    stroke="var(--color-paper-2)"
                    strokeWidth="0.9"
                    style={{ opacity: 0, transition: 'opacity 150ms ease' }}
                  />
                </g>
              );
            })}
          </svg>
          {(liveLabels.length > 0 ? liveLabels : topicConfig.labels).map((lbl) => (
            <div
              key={lbl.id}
              ref={(el) => {
                labelElsRef.current[lbl.id] = el;
              }}
              className={`absolute top-0 left-0 max-w-[116px] truncate whitespace-nowrap rounded-control border px-1.5 py-0.5 text-[10px] font-medium leading-none transition-opacity duration-150 ${
                TONE_CLASS[lbl.tone] ?? TONE_CLASS.anatomy
              }`}
              style={{ opacity: 0 }}
            >
              {lbl.text}
            </div>
          ))}
        </div>
      )}

      {/* Top-Right Minimal Floating Cluster: Controls | Reset | Fullscreen */}
      <div
        ref={controlsRef}
        className="pointer-events-auto absolute top-2 right-2 z-30 flex max-h-[calc(100%-1rem)] flex-col items-end"
      >
        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-control border border-hud-border bg-hud-bg/90 p-0.5 backdrop-blur-sm">
          <button
            ref={controlsBtnRef}
            type="button"
            onClick={() => setShowControls((c) => !c)}
            aria-expanded={showControls}
            aria-haspopup="true"
            aria-controls={popoverId}
            className={`inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-control px-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              showControls
                ? 'bg-accent-soft text-accent'
                : 'text-ink-2 hover:bg-paper-3 hover:text-ink'
            }`}
          >
            <SlidersHorizontal className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Controls</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset camera & view"
            aria-label="Reset 3D view"
            className="inline-flex h-6 w-6 items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>

          {onExpandFullscreen && (
            <button
              type="button"
              onClick={onExpandFullscreen}
              title="Expand 3D viewer"
              aria-label="Expand 3D viewer"
              className="inline-flex h-6 w-6 items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Controls Popover */}
        {showControls && (
          <div
            id={popoverId}
            role="dialog"
            aria-label="3D viewer controls"
            className="mt-1.5 min-h-0 w-60 space-y-2.5 overflow-y-auto overscroll-contain rounded-control border border-hud-border bg-hud-bg/95 p-2.5 text-ink backdrop-blur-sm"
          >
            {/* Camera Presets */}
            <div className="space-y-1">
              <div className="text-[10px] font-medium text-muted">Camera</div>
              <div
                role="group"
                aria-label="Camera presets"
                className="grid grid-cols-4 gap-0.5 rounded-control border border-rule bg-paper-2 p-0.5"
              >
                {CAMERA_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleCamera(p.id)}
                    aria-pressed={cameraPreset === p.id}
                    className={`whitespace-nowrap rounded-control px-1.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      cameraPreset === p.id
                        ? 'bg-accent-soft text-accent'
                        : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Render Modes */}
            <div className="space-y-1">
              <div className="text-[10px] font-medium text-muted">Render</div>
              <div
                role="group"
                aria-label="Render modes"
                className="grid grid-cols-3 gap-0.5 rounded-control border border-rule bg-paper-2 p-0.5"
              >
                {RENDER_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setRenderMode(m.id)}
                    aria-pressed={renderMode === m.id}
                    className={`whitespace-nowrap rounded-control px-1.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      renderMode === m.id
                        ? 'bg-accent-soft text-accent'
                        : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Overlay Toggles */}
            <div className="space-y-1">
              <div className="text-[10px] font-medium text-muted">Overlays</div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  data-testid="toggle-forces-btn"
                  onClick={() => setShowForces((f) => !f)}
                  aria-pressed={showForces}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-control border px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    showForces && !showFixation
                      ? 'border-tone-risk/60 bg-tone-risk-bg text-tone-risk'
                      : 'border-rule bg-paper-2 text-ink-2 hover:text-ink'
                  }`}
                >
                  <MoveUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Forces</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowLabels((s) => !s)}
                  aria-pressed={showLabels}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-control border px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    showLabels
                      ? 'border-accent/50 bg-accent-soft text-accent'
                      : 'border-rule bg-paper-2 text-ink-2 hover:text-ink'
                  }`}
                >
                  <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Labels</span>
                </button>

                {onToggleSyncView && (
                  <button
                    type="button"
                    onClick={onToggleSyncView}
                    aria-pressed={!!syncView}
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-control border px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      syncView
                        ? 'border-accent/50 bg-accent-soft text-accent'
                        : 'border-rule bg-paper-2 text-ink-2 hover:text-ink'
                    }`}
                  >
                    <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Sync X-ray</span>
                  </button>
                )}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-1.5 border-t border-rule pt-2">
              <label className="flex items-center gap-2 text-[11px] font-medium text-ink-2">
                <span className="w-12 shrink-0">Displace</span>
                <input
                  type="range"
                  data-testid="displacement-slider"
                  min={0}
                  max={200}
                  step={5}
                  value={showFixation ? 0 : displacement}
                  onChange={(e) => {
                    setShowFixation(false);
                    setDisplacement(Number(e.target.value));
                  }}
                  aria-label="Fracture displacement percentage"
                  className="h-1 min-w-0 flex-1 accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
                <span className="num w-8 shrink-0 text-right text-[11px] text-muted">
                  {showFixation ? '0%' : `${displacement}%`}
                </span>
              </label>

              <label
                title="Pull bone fragments apart along the fracture plane to inspect the break line clearly"
                className="flex items-center gap-2 text-[11px] font-medium text-ink-2"
              >
                <span className="w-12 shrink-0">Gap</span>
                <input
                  type="range"
                  data-testid="gap-slider"
                  min={0}
                  max={100}
                  step={5}
                  value={showFixation ? 0 : fractureGap}
                  onChange={(e) => {
                    setShowFixation(false);
                    setFractureGap(Number(e.target.value));
                  }}
                  aria-label="Fracture gap separation percentage"
                  className="h-1 min-w-0 flex-1 accent-status-op focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
                <span className="num w-8 shrink-0 text-right text-[11px] text-muted">
                  {showFixation ? '0%' : `${fractureGap}%`}
                </span>
              </label>
            </div>

            {/* Compact Color Legend */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-rule pt-2 text-[10px] text-muted">
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-tone-fracture" aria-hidden="true" />
                Fx line
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-tone-risk" aria-hidden="true" />
                Force
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-tone-artery" aria-hidden="true" />
                Artery
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-tone-nerve" aria-hidden="true" />
                Nerve
              </span>
              {(patientGroup === 'pediatric' || topicConfig.isPediatric) && (
                <span className="inline-flex items-center gap-1 text-tone-physis">
                  <span className="h-1.5 w-1.5 rounded-full bg-tone-physis" aria-hidden="true" />
                  Physis
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom-Left Floating Action: Reduce & fix */}
      <div className="pointer-events-auto absolute bottom-2 left-2 z-20">
        <button
          type="button"
          onClick={() => setShowFixation((f) => !f)}
          aria-pressed={showFixation}
          className={`inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-control border px-2 text-[11px] font-medium backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            showFixation
              ? 'border-status-nonop/45 bg-status-nonop-bg text-status-nonop'
              : 'border-hud-border bg-hud-bg/90 text-ink-2 hover:border-accent hover:text-ink'
          }`}
        >
          <Wrench className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>
            {showFixation
              ? fixationAvailable
                ? FIXATION_LABELS[subtypeProfile.fixation].split(' ')[0] + ' fix'
                : 'Reduced'
              : 'Reduce & fix'}
          </span>
        </button>
      </div>
    </div>
  );
}
