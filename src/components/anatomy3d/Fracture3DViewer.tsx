import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  RotateCcw,
  Tag,
  Wrench,
} from 'lucide-react';
import type { FractureId, PatientGroup } from '../../types/fracture';
import { getFracture3DConfig } from './fractureConfigs';
import { Fracture3DScene, type ProjectedLabel } from './Fracture3DScene';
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
  onExpandFullscreen?: () => void;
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
  anatomy:
    'border-slate-400/55 bg-white/90 text-slate-800 dark:border-slate-500/55 dark:bg-slate-900/88 dark:text-slate-100',
  fracture:
    'border-rose-500/60 bg-rose-50/94 text-rose-800 dark:border-rose-400/60 dark:bg-rose-950/90 dark:text-rose-200',
  risk:
    'border-amber-500/60 bg-amber-50/94 text-amber-900 dark:border-amber-400/60 dark:bg-amber-950/90 dark:text-amber-200',
  physis:
    'border-teal-500/60 bg-teal-50/94 text-teal-900 dark:border-teal-400/60 dark:bg-teal-950/90 dark:text-teal-200',
  artery:
    'border-red-500/60 bg-red-50/94 text-red-800 dark:border-red-400/60 dark:bg-red-950/92 dark:text-red-200',
  nerve:
    'border-amber-500/65 bg-amber-50/94 text-amber-900 dark:border-amber-400/65 dark:bg-amber-950/92 dark:text-amber-200',
};

const TONE_STROKE: Record<string, string> = {
  anatomy: '#64748b',
  fracture: '#e11d48',
  risk: '#d97706',
  physis: '#0d9488',
  artery: '#dc2626',
  nerve: '#d97706',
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
  onExpandFullscreen,
  className = '',
}: Fracture3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Fracture3DScene | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const lineElsRef = useRef<Record<string, SVGPolylineElement | null>>({});
  const dotElsRef = useRef<Record<string, SVGCircleElement | null>>({});

  const DEFAULT_DISPLACEMENT = 60;
  const DEFAULT_FRACTURE_GAP = 60;

  const [renderMode, setRenderMode] = useState<RenderMode>('anatomical');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(syncedCameraPreset ?? 'ap');
  const [displacement, setDisplacement] = useState<number>(DEFAULT_DISPLACEMENT);
  const [fractureGap, setFractureGap] = useState<number>(DEFAULT_FRACTURE_GAP);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showFixation, setShowFixation] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [anatomySource, setAnatomySource] = useState<'real' | 'procedural'>('procedural');
  const [liveLabels, setLiveLabels] = useState<AnatomyLabelAnchor[]>([]);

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
        onAnatomySourceChange: (src) => setAnatomySource(src),
        onLabelsChange: (labels) => setLiveLabels(labels),
        onProjectedLabels: (projected: ProjectedLabel[]) => {
          const w = el.clientWidth;
          const h = el.clientHeight;
          if (w <= 0 || h <= 0) return;

          const padX = 8;
          const minY = 44;
          const maxY = Math.max(minY + 20, h - 66);
          const minGap = 21;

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
      setWebglError(false);
    } catch {
      setWebglError(true);
    }

    return () => {
      scene?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      className={`relative flex flex-col overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-gradient-to-b from-[#d8e1ea] via-[#e2e8ef] to-[#cdd8e3] dark:border-[#243040] dark:from-[#0f1722] dark:via-[#0b1119] dark:to-[#070b11] ${
        compact ? 'aspect-[4/3] min-h-[300px]' : 'aspect-[4/3] min-h-[360px]'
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
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[var(--bg-surface-muted)] p-4 text-center">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            WebGL 3D view is unavailable on this browser/device.
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            Switch to the X-ray tab to inspect the clinical radiograph for {subtypeName}.
          </p>
        </div>
      )}

      {/* Projected 3D Callout Labels with Dashed Leader Lines */}
      {showLabels && !webglError && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <svg
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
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
                    stroke="#ffffff"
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
              className={`absolute top-0 left-0 whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[9px] font-bold leading-none shadow-xs transition-opacity duration-150 ${
                TONE_CLASS[lbl.tone] ?? TONE_CLASS.anatomy
              }`}
              style={{ opacity: 0 }}
            >
              {lbl.text}
            </div>
          ))}
        </div>
      )}

      {/* Top HUD Bar */}
      <div className="pointer-events-none relative z-20 flex flex-wrap items-start justify-between gap-1.5 p-2">
        {/* Camera Presets */}
        <div className="pointer-events-auto inline-flex items-center rounded-lg border border-black/10 bg-white/92 p-0.5 shadow-xs dark:border-white/10 dark:bg-[#0d141d]/92">
          {CAMERA_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleCamera(p.id)}
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-colors ${
                cameraPreset === p.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleReset}
            title="Reset camera & view"
            aria-label="Reset 3D view"
            className="ml-0.5 rounded-md p-1 text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        {/* Render Mode + Labels + Expand */}
        <div className="pointer-events-auto flex items-center gap-1">
          <div className="inline-flex items-center rounded-lg border border-black/10 bg-white/92 p-0.5 shadow-xs dark:border-white/10 dark:bg-[#0d141d]/92">
            {RENDER_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setRenderMode(m.id)}
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-colors ${
                  renderMode === m.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowLabels((s) => !s)}
            aria-pressed={showLabels}
            title="Toggle 3D anatomy labels"
            aria-label="Toggle 3D anatomy labels"
            className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border shadow-xs transition-colors ${
              showLabels
                ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-black/10 bg-white/92 text-[var(--text-muted)] dark:border-white/10 dark:bg-[#0d141d]/92'
            }`}
          >
            <Tag className="h-3 w-3" aria-hidden="true" />
          </button>

          {onExpandFullscreen && (
            <button
              type="button"
              onClick={onExpandFullscreen}
              title="Expand 3D viewer"
              aria-label="Expand 3D viewer"
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-black/10 bg-white/92 text-[var(--text-secondary)] shadow-xs transition-colors hover:text-[var(--text-primary)] dark:border-white/10 dark:bg-[#0d141d]/92"
            >
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Interactive Control Bar */}
      <div className="pointer-events-auto relative z-20 mt-auto border-t border-black/10 bg-white/92 px-2.5 py-1.5 dark:border-white/10 dark:bg-[#0d141d]/94">
        <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
            {/* Clinical Displacement Axis (0-200%) */}
            <label className="flex min-w-[118px] flex-1 items-center gap-1.5 text-[10px] font-semibold text-[var(--text-secondary)]">
              <span className="shrink-0">Displace</span>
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
                className="h-1 w-full min-w-[48px] max-w-[96px] accent-[var(--accent-primary)]"
              />
              <span className="w-8 shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                {showFixation ? '0%' : `${displacement}%`}
              </span>
            </label>

            {/* Fracture Gap / Split Separation Axis (0-100%) */}
            <label
              title="Pull bone fragments apart along the fracture plane to inspect the break line clearly"
              className="flex min-w-[106px] flex-1 items-center gap-1.5 text-[10px] font-semibold text-[var(--text-secondary)]"
            >
              <span className="shrink-0">Gap</span>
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
                className="h-1 w-full min-w-[44px] max-w-[88px] accent-rose-600 dark:accent-rose-400"
              />
              <span className="w-7 shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                {showFixation ? '0%' : `${fractureGap}%`}
              </span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => setShowFixation((f) => !f)}
            aria-pressed={showFixation}
            className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold transition-colors ${
              showFixation
                ? 'border-[var(--status-nonop)]/45 bg-[var(--status-nonop-bg)] text-[var(--status-nonop)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/50 hover:text-[var(--text-primary)]'
            }`}
          >
            <Wrench className="h-3 w-3" aria-hidden="true" />
            <span>
              {showFixation
                ? fixationAvailable
                  ? FIXATION_LABELS[subtypeProfile.fixation].split(' ')[0] + ' Fix'
                  : 'Reduced'
                : 'Reduce & Fix'}
            </span>
          </button>
        </div>

        {/* Micro legend */}
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[9px] font-medium text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            Fx line
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Force
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Artery
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-yellow-500" />
            Nerve
          </span>
          {(patientGroup === 'pediatric' || topicConfig.isPediatric) && (
            <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              Physis
            </span>
          )}
          {anatomySource === 'real' && (
            <span
              className="ml-auto rounded bg-emerald-500/12 px-1.5 py-0.5 text-[8.5px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300"
              title="3D bone and arterial meshes adapted from BodyParts3D 4.0 (DBCLS) via ashemag/human-atlas under CC BY 4.0"
            >
              BodyParts3D · CC-BY-4.0
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
