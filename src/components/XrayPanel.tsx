import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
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
  headerLeft?: ReactNode;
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
  patientGroup,
  isDark,
  xrays,
  headerLeft,
}: XrayPanelProps) {
  const hasXrays = xrays.length > 0;
  const [mode, setMode] = useState<ViewMode>(hasXrays ? 'compare' : '3d');
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [fullscreen3dOpen, setFullscreen3dOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [syncView, setSyncView] = useState(true);
  const [showFullCaption, setShowFullCaption] = useState(false);
  const dialog3dRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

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
    setShowFullCaption(false);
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

    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const FOCUSABLE_SELECTOR =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const getActiveContainer = () => (lightboxOpen ? lightboxRef.current : dialog3dRef.current);

    const rafId = window.requestAnimationFrame(() => {
      const container = getActiveContainer();
      if (!container) return;
      const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    });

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
      } else if (event.key === 'Tab') {
        const container = getActiveContainer();
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !container.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !container.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.requestAnimationFrame(() => {
        if (openerRef.current && document.contains(openerRef.current) && openerRef.current.offsetParent !== null) {
          openerRef.current.focus();
          return;
        }
        // Fallback when Fracture3DViewer unmounts/remounts its expand button on fullscreen toggle
        const expandBtn = dialog3dRef.current?.querySelector<HTMLElement>(
          'button[aria-label*="fullscreen" i], button[aria-label*="expand" i]',
        );
        if (expandBtn) {
          expandBtn.focus();
        }
      });
    };
  }, [lightboxOpen, fullscreen3dOpen, goNext, goPrev]);

  const modes: { id: ViewMode; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    [
      { id: 'compare', label: 'Compare', icon: Columns2 },
      { id: '3d', label: '3D', icon: Box },
      { id: 'xray', label: 'X-ray', icon: ScanEye },
    ];

  const render3dBox = (compact = false) => (
    <div
      ref={dialog3dRef}
      role={fullscreen3dOpen ? 'dialog' : undefined}
      aria-modal={fullscreen3dOpen ? true : undefined}
      aria-label={fullscreen3dOpen ? `3D Living Anatomy fullscreen: ${subtypeName}` : undefined}
      tabIndex={fullscreen3dOpen ? -1 : undefined}
      className={
        fullscreen3dOpen
          ? 'fixed inset-0 z-50 flex flex-col bg-pacs-bg/95 p-3 text-pacs-ink sm:p-6'
          : 'min-w-0'
      }
      onClick={fullscreen3dOpen ? () => setFullscreen3dOpen(false) : undefined}
    >
      <div
        className={
          fullscreen3dOpen
            ? 'mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3'
            : 'min-w-0'
        }
        onClick={fullscreen3dOpen ? (e) => e.stopPropagation() : undefined}
      >
        {fullscreen3dOpen && (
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
        )}

        <Fracture3DViewer
          fractureId={fractureId}
          subtypeId={subtypeId}
          subtypeName={subtypeName}
          patientGroup={patientGroup}
          isDark={isDark}
          hasXray={hasXrays}
          compact={fullscreen3dOpen ? false : compact}
          syncedCameraPreset={syncedCameraPreset}
          syncView={mode === 'compare' && hasXrays ? syncView : undefined}
          onToggleSyncView={
            mode === 'compare' && hasXrays ? () => setSyncView((s) => !s) : undefined
          }
          onExpandFullscreen={
            fullscreen3dOpen ? undefined : () => setFullscreen3dOpen(true)
          }
          className={fullscreen3dOpen ? 'aspect-auto min-h-0 flex-1' : undefined}
        />
      </div>
    </div>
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
              className="relative block h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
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
              {xrays.length === 1 && activeXray.view && (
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

          {xrays.length > 1 && mode !== '3d' && (
            <div
              role="group"
              aria-label="Radiograph views"
              className="absolute top-2 left-2 z-10 inline-flex max-w-[calc(100%-1rem)] flex-wrap items-center gap-0.5 rounded-control border border-pacs-border bg-pacs-scrim p-0.5 backdrop-blur-sm"
            >
              {xrays.map((xray, idx) => {
                const isSelected = idx === safeIndex;
                const rawLabel = xray.view ? xray.view : `Film ${idx + 1}`;
                const duplicateCount = xrays.filter(
                  (item) => (item.view || '') === (xray.view || ''),
                ).length;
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
                    aria-pressed={isSelected}
                    className={`max-w-[140px] truncate whitespace-nowrap rounded-control px-1.5 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isSelected
                        ? 'bg-accent-soft text-accent'
                        : 'text-pacs-ink/85 hover:bg-pacs-surface hover:text-pacs-ink'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {/* Unified Compact Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">{headerLeft}</div>

        <div
          role="tablist"
          aria-label="Imaging view mode"
          className="inline-flex shrink-0 rounded-control border border-rule bg-paper-2 p-0.5"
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
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? 'bg-paper text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Viewport Stage — keep Fracture3DViewer at stable tree position across compare/3d switches */}
      <div
        className={
          mode === 'compare'
            ? 'grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'
            : 'block'
        }
      >
        {mode !== 'xray' && <div className="min-w-0">{render3dBox(mode === 'compare')}</div>}
        {mode !== '3d' && <div className="min-w-0">{renderXrayBox(mode === 'compare')}</div>}
      </div>

      {/* Single-line Caption & Source Attribution */}
      {mode !== '3d' && activeXray && (
        <div className="flex items-start justify-between gap-3 border-t border-rule pt-1.5 text-xs">
          <button
            type="button"
            onClick={() => setShowFullCaption((prev) => !prev)}
            className={`min-w-0 flex-1 text-left text-ink-2 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              showFullCaption ? 'leading-relaxed break-words' : 'truncate'
            }`}
            title={showFullCaption ? 'Collapse caption' : 'Expand full caption'}
          >
            {activeXray.caption}
          </button>
          <a
            href={activeXray.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${getSourceTextClass(activeXray.source)}`}
          >
            <span>{activeXray.source}</span>
            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        </div>
      )}

      {/* Fullscreen Radiology Lightbox Modal */}
      {lightboxOpen && activeXray && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Radiology lightbox: ${activeXray.alt}`}
          tabIndex={-1}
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
