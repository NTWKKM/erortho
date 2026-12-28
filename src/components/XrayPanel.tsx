import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Columns2,
  ExternalLink,
  ImageOff,
  Maximize2,
  ScanEye,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { FractureId, PatientGroup, XrayImage } from '../types/fracture';
import { mapXrayViewToCameraPreset } from '../utils/xrayCameraSync';
import { Fracture3DViewer } from './anatomy3d/Fracture3DViewer';

type ViewMode = '3d' | 'xray' | 'compare';

interface XrayPanelProps {
  fractureId: FractureId;
  subtypeId: string;
  subtypeName: string;
  diagramKey: string;
  patientGroup: PatientGroup;
  isDark: boolean;
  xrays: XrayImage[];
}

function resolveAssetUrl(assetPath: string): string {
  if (/^https?:\/\//.test(assetPath)) return assetPath;
  const base = import.meta.env.BASE_URL || './';
  return `${base.replace(/\/+$/, '')}/${assetPath.replace(/^\/+/, '')}`;
}

function getSourceBadgeClass(source: XrayImage['source']): string {
  switch (source) {
    case 'OrthoBullets':
      return 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300';
    case 'Wikimedia Commons':
      return 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'Radiopaedia':
      return 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300';
  }
}

export function XrayPanel({
  fractureId,
  subtypeId,
  subtypeName,
  diagramKey,
  patientGroup,
  isDark,
  xrays,
}: XrayPanelProps) {
  const hasXrays = xrays.length > 0;
  const [mode, setMode] = useState<ViewMode>(hasXrays ? 'compare' : '3d');
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [fullscreen3dOpen, setFullscreen3dOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [syncView, setSyncView] = useState(true);

  const safeIndex = activeIndex < xrays.length ? activeIndex : 0;
  const activeXray = xrays[safeIndex];
  const syncedCameraPreset =
    syncView && activeXray
      ? mapXrayViewToCameraPreset(activeXray.view)
      : undefined;

  useEffect(() => {
    setActiveIndex(0);
    setImgStatus('loading');
    setLightboxOpen(false);
    setFullscreen3dOpen(false);
    setZoomed(false);
    setMode((prev) => {
      if (xrays.length === 0) return '3d';
      return prev;
    });
  }, [subtypeId, xrays.length]);

  useEffect(() => {
    setImgStatus('loading');
    setZoomed(false);
  }, [activeXray?.src]);

  const goPrev = useCallback(() => {
    if (xrays.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + xrays.length) % xrays.length);
  }, [xrays.length]);

  const goNext = useCallback(() => {
    if (xrays.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % xrays.length);
  }, [xrays.length]);

  useEffect(() => {
    if (!lightboxOpen && !fullscreen3dOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
        setFullscreen3dOpen(false);
        setZoomed(false);
      } else if (lightboxOpen && event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (lightboxOpen && event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, fullscreen3dOpen, goNext, goPrev]);

  const modes: { id: ViewMode; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    [
      { id: 'compare', label: 'Compare', icon: Columns2 },
      { id: '3d', label: '3D', icon: Box },
      { id: 'xray', label: 'X-ray', icon: ScanEye },
    ];

  const render3dBox = (compact = false) => (
    <Fracture3DViewer
      fractureId={fractureId}
      subtypeId={subtypeId}
      subtypeName={subtypeName}
      patientGroup={patientGroup}
      isDark={isDark}
      compact={compact}
      syncedCameraPreset={syncedCameraPreset}
      onExpandFullscreen={() => setFullscreen3dOpen(true)}
    />
  );

  const renderXrayBox = (compact = false) => {
    if (!activeXray) {
      return (
        <div
          className={`flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-4 text-center dark:bg-[#0d131a] ${
            compact ? 'aspect-[4/3]' : 'aspect-[4/3]'
          }`}
        >
          <ImageOff className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            No radiograph available for this subtype yet.
          </p>
          <button
            type="button"
            onClick={() => setMode('3d')}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]/50"
          >
            View 3D Anatomy
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <div
          className={`group relative overflow-hidden rounded-lg border border-[#243040] bg-[#05080c] ${
            compact ? 'aspect-[4/3]' : 'aspect-[4/3]'
          }`}
        >
          {imgStatus === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#090d12]">
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-[var(--accent-primary)]" />
                <span className="text-[11px] font-mono text-white/60">Loading film…</span>
              </div>
            </div>
          )}

          {imgStatus === 'error' ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-white/80">
              <ImageOff className="h-6 w-6 text-white/50" aria-hidden="true" />
              <p className="text-xs">Unable to load radiograph preview.</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setImgStatus('loading')}
                  className="rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20"
                >
                  Retry
                </button>
                <a
                  href={activeXray.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20"
                >
                  <span>Open source</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="relative block h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              aria-label={`Expand radiograph: ${activeXray.alt}`}
            >
              <img
                src={resolveAssetUrl(activeXray.src)}
                alt={activeXray.alt}
                loading="eager"
                onLoad={() => setImgStatus('loaded')}
                onError={() => setImgStatus('error')}
                className={`h-full w-full object-contain transition-opacity duration-200 ${
                  imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                }`}
              />
              {activeXray.view && (
                <span className="pointer-events-none absolute top-2 left-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-white/90 backdrop-blur-xs">
                  {activeXray.view}
                </span>
              )}
              <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-black/70 px-2 py-1 text-[10px] font-semibold text-white/90 opacity-85 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                <span className={compact ? 'sr-only sm:not-sr-only' : ''}>Expand</span>
              </span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--border-strong)]/60 bg-[var(--bg-surface-muted)] p-3.5 shadow-inner sm:p-4 dark:border-[#2c3b4f] dark:bg-[#090d12]">
      {/* Top Toolbar: Mode Switcher + Metadata */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Imaging view mode"
          className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 dark:border-[#2c3b4f] dark:bg-[#121820]"
        >
          {modes.map(({ id, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
          {mode === 'compare' && hasXrays && (
            <button
              type="button"
              onClick={() => setSyncView((s) => !s)}
              aria-pressed={syncView}
              className={`rounded-md border px-2 py-0.5 font-sans text-[10px] font-semibold normal-case tracking-normal transition-colors ${
                syncView
                  ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {syncView ? 'View Synced' : 'Free 3D'}
            </button>
          )}
          <span className="truncate max-w-[140px]">{diagramKey}</span>
          <span>·</span>
          <span>{patientGroup === 'adult' ? 'Adult' : 'Pediatric'}</span>
        </div>
      </div>

      {/* Multi-view selector pills */}
      {hasXrays && xrays.length > 1 && mode !== '3d' && (
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="Radiograph views">
          {xrays.map((xray, idx) => {
            const isSelected = idx === safeIndex;
            const label = xray.view ? xray.view : `Film ${idx + 1}`;
            return (
              <button
                key={`${xray.src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/40 hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Viewport */}
      {mode === '3d' && render3dBox()}
      {mode === 'xray' && renderXrayBox()}
      {mode === 'compare' && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              3D Living Anatomy
            </div>
            {render3dBox(true)}
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Radiograph{activeXray?.view ? ` · ${activeXray.view}` : ''}
            </div>
            {renderXrayBox(true)}
          </div>
        </div>
      )}

      {/* Caption & Source Attribution */}
      {mode !== '3d' && activeXray && (
        <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-2.5 dark:border-[#243040]">
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {activeXray.caption}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 font-semibold ${getSourceBadgeClass(activeXray.source)}`}
              >
                {activeXray.source}
              </span>
              {activeXray.license && (
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                  {activeXray.license}
                </span>
              )}
            </div>
            <a
              href={activeXray.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>View source</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Fullscreen 3D Living Anatomy Modal */}
      {fullscreen3dOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`3D Living Anatomy fullscreen: ${subtypeName}`}
          className="fixed inset-0 z-50 flex flex-col bg-black/90 p-3 text-white sm:p-6"
          onClick={() => setFullscreen3dOpen(false)}
        >
          <div
            className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  3D Living Anatomy
                </div>
                <div className="truncate text-sm font-bold text-white sm:text-base">
                  {subtypeName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFullscreen3dOpen(false)}
                className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20"
                aria-label="Close 3D fullscreen"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Fracture3DViewer
              fractureId={fractureId}
              subtypeId={subtypeId}
              subtypeName={subtypeName}
              patientGroup={patientGroup}
              isDark={isDark}
              className="aspect-auto min-h-0 flex-1"
            />
          </div>
        </div>
      )}

      {/* Fullscreen Radiology Lightbox Modal */}
      {lightboxOpen && activeXray && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Radiology lightbox: ${activeXray.alt}`}
          className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="truncate text-sm font-bold text-white">{subtypeName}</span>
              {activeXray.view && (
                <span className="shrink-0 rounded bg-white/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-white/90">
                  {activeXray.view}
                </span>
              )}
              {xrays.length > 1 && (
                <span className="shrink-0 font-mono text-xs text-white/60">
                  {safeIndex + 1} / {xrays.length}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">1×</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">2×</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20"
                aria-label="Close lightbox"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Image Canvas */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {xrays.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous radiograph"
                className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/70 p-2 text-white transition-colors hover:bg-white/20 sm:left-5"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <img
              src={resolveAssetUrl(activeXray.src)}
              alt={activeXray.alt}
              onClick={() => setZoomed((z) => !z)}
              className={`max-w-none transition-transform duration-200 ${
                zoomed
                  ? 'h-auto w-auto min-w-full cursor-zoom-out scale-100'
                  : 'max-h-full max-w-full cursor-zoom-in object-contain'
              }`}
              style={zoomed ? { width: 'min(1800px, 200%)' } : undefined}
            />

            {xrays.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next radiograph"
                className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/70 p-2 text-white transition-colors hover:bg-white/20 sm:right-5"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Footer */}
          <div
            className="border-t border-white/10 bg-black/80 px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-white/85">{activeXray.caption}</p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/90">
                  {activeXray.source}
                  {activeXray.license ? ` · ${activeXray.license}` : ''}
                </span>
                <a
                  href={activeXray.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200 hover:underline"
                >
                  <span>Source</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <span className="hidden text-[10px] font-mono text-white/40 sm:inline">
                  ESC close{xrays.length > 1 ? ' · ←/→ switch' : ''}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
