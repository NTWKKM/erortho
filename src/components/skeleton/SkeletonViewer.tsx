import { useState } from 'react';
import { Search } from 'lucide-react';
import type { BodyView, FractureId, PatientGroup, ZoomRegion } from '../../types/fracture';
import { AdultSkeletonSvg, BONE_LABELS } from './AdultSkeletonSvg';
import { PediatricSkeletonSvg } from './PediatricSkeletonSvg';
import { RegionalZoomModal } from './RegionalZoomModal';

export interface SkeletonViewerProps {
  patientGroup: PatientGroup;
  view: BodyView;
  selectedId: FractureId | null;
  onSelectFracture: (id: FractureId) => void;
  onChangePatientGroup: (group: PatientGroup) => void;
  onChangeView: (view: BodyView) => void;
}

const ZOOM_PILLS: { region: ZoomRegion; label: string }[] = [
  { region: 'hand-wrist', label: 'Hand / Wrist' },
  { region: 'foot-ankle', label: 'Foot / Ankle' },
  { region: 'spine', label: 'Spine' },
];

export function SkeletonViewer({
  patientGroup,
  view,
  selectedId,
  onSelectFracture,
  onChangePatientGroup,
  onChangeView,
}: SkeletonViewerProps) {
  const [hoveredId, setHoveredId] = useState<FractureId | null>(null);
  const [zoomRegion, setZoomRegion] = useState<ZoomRegion | null>(null);

  const activeLabel = hoveredId ? BONE_LABELS[hoveredId] : selectedId ? BONE_LABELS[selectedId] : null;

  return (
    <section
      className="flex h-full flex-col overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-label="Interactive Skeleton Viewer"
    >
      {/* Toolbar */}
      <div
        className="flex flex-col gap-2.5 border-b px-3.5 py-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {/* Row 1: Patient group + Body view segmented toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
            }}
            role="group"
            aria-label="Patient group"
          >
            {(['adult', 'pediatric'] as const).map((group) => {
              const active = patientGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => onChangePatientGroup(group)}
                  aria-pressed={active}
                  className="rounded-md px-3 py-1 text-xs font-semibold transition"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {group === 'adult' ? 'Adult' : 'Pediatric'}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
            }}
            role="group"
            aria-label="Body view"
          >
            {(['anterior', 'posterior'] as const).map((v) => {
              const active = view === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => onChangeView(v)}
                  aria-pressed={active}
                  className="rounded-md px-3 py-1 text-xs font-semibold transition"
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? '0 1px 2px rgb(0 0 0 / 0.08)' : undefined,
                  }}
                >
                  {v === 'anterior' ? 'Anterior' : 'Posterior'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: Regional zoom pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
            Zoom:
          </span>
          {ZOOM_PILLS.map(({ region, label }) => (
            <button
              key={region}
              type="button"
              onClick={() => setZoomRegion(region)}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Search className="h-3 w-3" style={{ color: 'var(--accent-primary)' }} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Dedicated non-overlapping active/hover bone status strip */}
      <div
        className="flex min-h-[30px] items-center justify-between gap-2 border-b px-3.5 py-1"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {hoveredId ? 'Hovering' : selectedId ? 'Selected' : 'No bone selected'}
        </span>
        {activeLabel ? (
          <span
            className="truncate rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: hoveredId ? 'var(--bone-highlight)' : 'var(--accent-primary)',
              color: hoveredId ? 'var(--text-primary)' : 'var(--accent-primary)',
            }}
            role="status"
            aria-live="polite"
          >
            {activeLabel}
          </span>
        ) : (
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            —
          </span>
        )}
      </div>

      {/* SVG Canvas */}
      <div
        className="relative flex min-h-[420px] flex-1 items-center justify-center overflow-hidden p-2 sm:p-3"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <div className="h-full max-h-[680px] w-full max-w-[360px]">
          {patientGroup === 'adult' ? (
            <AdultSkeletonSvg
              view={view}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onSelectFracture={onSelectFracture}
              onHoverChange={setHoveredId}
            />
          ) : (
            <PediatricSkeletonSvg
              view={view}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onSelectFracture={onSelectFracture}
              onHoverChange={setHoveredId}
            />
          )}
        </div>
      </div>

      {/* Subtle footer hint */}
      <div
        className="border-t px-3.5 py-2 text-center text-[11px]"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <p>Click any bone or growth plate to inspect fracture guide</p>
        {patientGroup === 'adult' && view === 'anterior' && (
          <p className="mt-0.5 text-[10px] opacity-80">
            Heel, olecranon &amp; spine also clickable in anterior view
          </p>
        )}
      </div>

      {/* Regional Zoom Modal */}
      <RegionalZoomModal
        region={zoomRegion}
        patientGroup={patientGroup}
        selectedId={selectedId}
        onClose={() => setZoomRegion(null)}
        onSelectFracture={onSelectFracture}
      />
    </section>
  );
}
