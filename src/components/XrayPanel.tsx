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

function getSourceTextClass(source: XrayImage['source']): string {
  switch (source) {
    case 'OrthoBullets':
      return 'text-src-ob';
    case 'Wikimedia Commons':
      return 'text-src-wiki';
    case 'Radiopaedia':
      return 'text-src-rad';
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
    syncView && activeXray ? mapXrayViewToCameraPreset(activeXray.view) : undefined;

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
        <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-control border border-dashed border-rule bg-paper-3 p-4 text-center">
          <ImageOff className="h-6 w-6 text-muted" aria-hidden="true" />
          <p className="text-xs text-ink-2">No radiograph available for this subtype yet.</p>
          <button
            type="button"
            onClick={() => setMode('3d')}
            className="whitespace-nowrap rounded-control border border-rule-2 bg-paper-2 px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            View 3D anatomy
          </button>
        </div>
      );
    }

    return (
      <div className="min-w-0">
        <div className="group relative aspect-[4/3] overflow-hidden rounded-control border border-pacs-border bg-pacs-bg">
          {imgStatus === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-pacs-surface">
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 rounded-full border-2 border-pacs-border border-t-accent motion-safe:animate-spin motion-reduce:animate-none" />
                <span className="text-xs text-pacs-muted">Loading film…</span>
              </div>
            </div>
          )}

          {imgStatus === 'error' ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-pacs-ink">
              <ImageOff className="h-6 w-6 text-pacs-muted" aria-hidden="true" />
              <p className="text-xs">Unable to load radiograph preview.</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setImgStatus('loading')}
                  className="whitespace-nowrap rounded-control border border-pacs-border bg-pacs-surface px-2.5 py-1 text-xs font-medium text-pacs-ink transition-colors hover:border-accent"
                >
                  Retry
                </button>
                <a
                  href={activeXray.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-control border border-pacs-border bg-pacs-surface px-2.5 py-1 text-xs font-medium text-pacs-ink transition-colors hover:border-accent"
                >
                  <span>Open source</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="relative block h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                <span className="pointer-events-none absolute top-2 left-2 max-w-[75%] truncate rounded-control border border-pacs-border bg-pacs-scrim px-2 py-0.5 text-[11px] font-medium text-pacs-ink">
                  {activeXray.view}
                </span>
              )}
              <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-control border border-pacs-border bg-pacs-scrim px-2 py-1 text-[11px] font-medium text-pacs-ink opacity-90 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className={compact ? 'sr-only sm:not-sr-only' : ''}>Expand</span>
              </span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="ticks relative overflow-hidden rounded-control border border-rule bg-paper-2 p-3.5 sm:p-4">
      {/* Top Toolbar: Mode Switcher + Sync + Context */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Imaging view mode"
          className="inline-flex rounded-control border border-rule bg-paper p-0.5"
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
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border border-rule-2 bg-paper-3 text-ink'
                    : 'border border-transparent text-muted hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex min-w-0 items-center gap-2.5 text-xs text-muted">
          {mode === 'compare' && hasXrays && (
            <button
              type="button"
              onClick={() => setSyncView((s) => !s)}
              aria-pressed={syncView}
              className={`shrink-0 whitespace-nowrap rounded-control border px-2 py-1 text-xs font-medium transition-colors ${
                syncView
                  ? 'border-accent/50 bg-accent-soft text-accent'
                  : 'border-rule bg-paper text-muted hover:text-ink'
              }`}
            >
              {syncView ? 'View synced' : 'Free 3D'}
            </button>
          )}
          <span className="hidden max-w-[140px] truncate sm:inline">{diagramKey}</span>
          <span className="hidden sm:inline" aria-hidden="true">/</span>
          <span className="shrink-0 whitespace-nowrap">
            {patientGroup === 'adult' ? 'Adult' : 'Pediatric'}
          </span>
        </div>
      </div>

      {/* Multi-view Radiograph Selector */}
      {hasXrays && xrays.length > 1 && mode !== '3d' && (
        <div
          className="mb-3 flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Radiograph views"
        >
          {xrays.map((xray, idx) => {
            const isSelected = idx === safeIndex;
            const rawLabel = xray.view ? xray.view : `Film ${idx + 1}`;
            const duplicateCount = xrays.filter((item) => (item.view || '') === (xray.view || '')).length;
            const samePrior = xrays
              .slice(0, idx)
              .filter((item) => (item.view || '') === (xray.view || '')).length;
            const label =
              xray.view && duplicateCount > 1 ? `${rawLabel} ${samePrior + 1}` : rawLabel;
            return (
              <button
                key={`${xray.src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`max-w-full truncate whitespace-nowrap rounded-control border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'border-accent/50 bg-accent-soft text-accent'
                    : 'border-rule bg-paper text-ink-2 hover:border-rule-2 hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Viewport Stage */}
      {mode === '3d' && render3dBox()}
      {mode === 'xray' && renderXrayBox()}
      {mode === 'compare' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-1.5">
            <div className="text-xs font-medium text-muted">3D living anatomy</div>
            {render3dBox(true)}
          </div>
          <div className="min-w-0 space-y-1.5">
            <div className="truncate text-xs font-medium text-muted">
              Radiograph{activeXray?.view ? ` (${activeXray.view})` : ''}
            </div>
            {renderXrayBox(true)}
          </div>
        </div>
      )}

      {/* Caption & Unboxed Source Attribution */}
      {mode !== '3d' && activeXray && (
        <div className="mt-3 space-y-2 border-t border-rule pt-3">
          <p className="text-xs leading-relaxed text-ink-2 break-words">{activeXray.caption}</p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className={`font-medium ${getSourceTextClass(activeXray.source)}`}>
                {activeXray.source}
              </span>
              {activeXray.license && (
                <>
                  <span className="text-muted" aria-hidden="true">/</span>
                  <span className="text-muted">{activeXray.license}</span>
                </>
              )}
            </div>
            <a
              href={activeXray.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-accent hover:underline"
            >
              <span>View source</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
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
          className="fixed inset-0 z-50 flex flex-col bg-pacs-bg/95 p-3 text-pacs-ink sm:p-6"
          onClick={() => setFullscreen3dOpen(false)}
        >
          <div
            className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-medium text-accent">3D living anatomy</div>
                <div className="truncate text-sm font-medium text-pacs-ink sm:text-base">
                  {subtypeName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFullscreen3dOpen(false)}
                className="inline-flex shrink-0 items-center justify-center rounded-control border border-pacs-border bg-pacs-surface p-2 text-pacs-ink transition-colors hover:border-accent"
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
          className="fixed inset-0 z-50 flex flex-col bg-pacs-bg text-pacs-ink"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between gap-3 border-b border-pacs-border px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="truncate text-sm font-medium text-pacs-ink">{subtypeName}</span>
              {activeXray.view && (
                <span className="shrink-0 whitespace-nowrap rounded-control border border-pacs-border bg-pacs-surface px-2 py-0.5 text-xs text-pacs-ink">
                  {activeXray.view}
                </span>
              )}
              {xrays.length > 1 && (
                <span className="num shrink-0 whitespace-nowrap text-xs text-pacs-muted">
                  {safeIndex + 1} / {xrays.length}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-control border border-pacs-border bg-pacs-surface px-2.5 py-1.5 text-xs font-medium text-pacs-ink transition-colors hover:border-accent"
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="num hidden sm:inline">1×</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="num hidden sm:inline">2×</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                className="inline-flex items-center justify-center rounded-control border border-pacs-border bg-pacs-surface p-1.5 text-pacs-ink transition-colors hover:border-accent"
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
                className="absolute top-1/2 left-3 z-10 -translate-y-1/2 rounded-control border border-pacs-border bg-pacs-surface p-2 text-pacs-ink transition-colors hover:border-accent sm:left-5"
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
                className="absolute top-1/2 right-3 z-10 -translate-y-1/2 rounded-control border border-pacs-border bg-pacs-surface p-2 text-pacs-ink transition-colors hover:border-accent sm:right-5"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Footer */}
          <div
            className="border-t border-pacs-border bg-pacs-surface px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 text-xs">
              <p className="min-w-0 flex-1 text-pacs-ink break-words">{activeXray.caption}</p>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <span className="text-pacs-muted">
                  {activeXray.source}
                  {activeXray.license ? ` (${activeXray.license})` : ''}
                </span>
                <a
                  href={activeXray.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-accent hover:underline"
                >
                  <span>Source</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
                <span className="hidden text-xs text-pacs-muted sm:inline">
                  ESC to close{xrays.length > 1 ? ', arrows to switch' : ''}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
