import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Tag,
  Wrench,
} from 'lucide-react';
import type { FractureId, PatientGroup } from '../../types/fracture';
import { getFracture3DConfig } from './fractureConfigs';
import { Fracture3DScene, type ProjectedLabel } from './Fracture3DScene';
import {
  FIXATION_LABELS,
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
    'border-slate-400/50 bg-white/88 text-slate-800 dark:border-slate-500/50 dark:bg-slate-900/85 dark:text-slate-100',
  fracture:
    'border-rose-500/55 bg-rose-50/92 text-rose-800 dark:border-rose-400/55 dark:bg-rose-950/88 dark:text-rose-200',
  risk:
    'border-amber-500/60 bg-amber-50/92 text-amber-900 dark:border-amber-400/60 dark:bg-amber-950/88 dark:text-amber-200',
  physis:
    'border-teal-500/60 bg-teal-50/92 text-teal-900 dark:border-teal-400/60 dark:bg-teal-950/88 dark:text-teal-200',
};

export function Fracture3DViewer({
  fractureId,
  subtypeId,
  subtypeName,
  patientGroup,
  isDark,
  compact = false,
  onExpandFullscreen,
  className = '',
}: Fracture3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Fracture3DScene | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  const [renderMode, setRenderMode] = useState<RenderMode>('anatomical');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('orbit');
  const [displacement, setDisplacement] = useState<number>(100);
  const [playing, setPlaying] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(!compact);
  const [showFixation, setShowFixation] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [anatomySource, setAnatomySource] = useState<'real' | 'procedural'>('procedural');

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
        onProjectedLabels: (projected: ProjectedLabel[]) => {
          for (const item of projected) {
            const node = labelElsRef.current[item.id];
            if (!node) continue;
            if (!item.visible) {
              node.style.opacity = '0';
              continue;
            }
            node.style.opacity = '1';
            node.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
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

  // Sync active fracture topic & subtype
  useEffect(() => {
    setShowFixation(false);
    setDisplacement(100);
    setCameraPreset('orbit');
    const scene = sceneRef.current;
    if (!scene) return;
    scene.setShowFixation(false);
    scene.setDisplacement(1);
    scene.setFracture(topicConfig, subtypeProfile);
    scene.setCameraPreset('orbit');
  }, [topicConfig, subtypeProfile]);

  useEffect(() => {
    sceneRef.current?.setRenderMode(renderMode);
  }, [renderMode]);

  useEffect(() => {
    sceneRef.current?.setDisplacement(displacement / 100);
  }, [displacement]);

  useEffect(() => {
    sceneRef.current?.setPlaying(playing);
  }, [playing]);

  useEffect(() => {
    setShowLabels(!compact);
  }, [compact]);

  useEffect(() => {
    sceneRef.current?.setShowFixation(showFixation);
  }, [showFixation]);

  function handleCamera(preset: CameraPreset) {
    setCameraPreset(preset);
    sceneRef.current?.setCameraPreset(preset);
  }

  function handleReset() {
    setCameraPreset('orbit');
    setShowFixation(false);
    setDisplacement(100);
    setPlaying(true);
    sceneRef.current?.setCameraPreset('orbit');
  }

  const fixationAvailable = subtypeProfile.fixation !== 'none';

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-gradient-to-b from-[#f3f1ec] via-[#eae6dc] to-[#dfd9cd] dark:border-[#243040] dark:from-[#0f1722] dark:via-[#0b1119] dark:to-[#070b11] ${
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

      {/* Projected 3D Callout Labels */}
      {showLabels && !webglError && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {topicConfig.labels.map((lbl) => (
            <div
              key={lbl.id}
              ref={(el) => {
                labelElsRef.current[lbl.id] = el;
              }}
              className={`absolute top-0 left-0 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-xs backdrop-blur-xs transition-opacity duration-150 ${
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
        <div className="pointer-events-auto inline-flex items-center rounded-lg border border-black/10 bg-white/80 p-0.5 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#0d141d]/80">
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
          <div className="inline-flex items-center rounded-lg border border-black/10 bg-white/80 p-0.5 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#0d141d]/80">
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
            className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border shadow-xs backdrop-blur-md transition-colors ${
              showLabels
                ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-black/10 bg-white/80 text-[var(--text-muted)] dark:border-white/10 dark:bg-[#0d141d]/80'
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
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-black/10 bg-white/80 text-[var(--text-secondary)] shadow-xs backdrop-blur-md transition-colors hover:text-[var(--text-primary)] dark:border-white/10 dark:bg-[#0d141d]/80"
            >
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Interactive Control Bar */}
      <div className="pointer-events-auto relative z-20 mt-auto border-t border-black/10 bg-white/82 px-2.5 py-1.5 backdrop-blur-md dark:border-white/10 dark:bg-[#0d141d]/85">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause living motion' : 'Play living motion'}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50"
            >
              {playing ? (
                <Pause className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3" aria-hidden="true" />
              )}
            </button>

            <label className="flex min-w-0 flex-1 items-center gap-1.5 text-[10px] font-semibold text-[var(--text-secondary)]">
              <span className="hidden shrink-0 sm:inline">Deform</span>
              <input
                type="range"
                min={0}
                max={100}
                value={showFixation ? 0 : displacement}
                onChange={(e) => {
                  setShowFixation(false);
                  setPlaying(false);
                  setDisplacement(Number(e.target.value));
                }}
                aria-label="Fracture displacement percentage"
                className="h-1 w-full min-w-[56px] max-w-[120px] accent-[var(--accent-primary)]"
              />
              <span className="w-7 shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                {showFixation ? '0%' : `${displacement}%`}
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
