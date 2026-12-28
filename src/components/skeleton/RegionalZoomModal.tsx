import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { FractureId, PatientGroup, ZoomRegion } from '../../types/fracture';
import { BONE_LABELS, createHotspotHandlers } from './AdultSkeletonSvg';

export interface RegionalZoomModalProps {
  region: ZoomRegion | null;
  patientGroup: PatientGroup;
  selectedId: FractureId | null;
  onClose: () => void;
  onSelectFracture: (id: FractureId) => void;
}

const REGION_TITLES: Record<ZoomRegion, { title: string; subtitle: string }> = {
  'hand-wrist': {
    title: 'Hand & Wrist Zoom',
    subtitle: 'Distal radius, scaphoid (anatomical snuffbox), carpals & metacarpals',
  },
  'foot-ankle': {
    title: 'Foot & Ankle Zoom',
    subtitle: 'Malleoli, talar dome, calcaneus & subtalar joint complex',
  },
  spine: {
    title: 'Spine Zoom',
    subtitle: 'Cervical (C1–C7), Thoracic (T1–T12), Lumbar (L1–L5) & Sacrum',
  },
};

export function RegionalZoomModal({
  region,
  patientGroup,
  selectedId,
  onClose,
  onSelectFracture,
}: RegionalZoomModalProps) {
  const [hoveredId, setHoveredId] = useState<FractureId | null>(null);

  useEffect(() => {
    if (!region) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [region, onClose]);

  if (!region) return null;

  const isPeds = patientGroup === 'pediatric';
  const meta = REGION_TITLES[region];

  const handlePick = (id: FractureId) => {
    onSelectFracture(id);
    onClose();
  };

  const boneStyle = (id: FractureId) => {
    const active = selectedId === id;
    const hovered = hoveredId === id;
    return {
      fill: active
        ? 'var(--accent-primary)'
        : hovered
          ? 'color-mix(in srgb, var(--accent-primary) 34%, var(--bone-fill))'
          : 'var(--bone-fill)',
      stroke: active
        ? 'var(--accent-primary)'
        : hovered
          ? 'var(--bone-highlight)'
          : 'var(--bone-stroke)',
      strokeWidth: active ? 2.8 : hovered ? 2.1 : 1.4,
      cursor: 'pointer',
      outline: 'none',
      transition: 'fill 140ms ease, stroke 140ms ease, filter 140ms ease',
      filter: active ? 'drop-shadow(0 0 8px var(--accent-primary))' : undefined,
    };
  };

  const quickTargets: FractureId[] =
    region === 'hand-wrist'
      ? isPeds
        ? ['peds-distal-radius', 'peds-physeal', 'adult-distal-radius', 'adult-scaphoid']
        : ['adult-distal-radius', 'adult-scaphoid']
      : region === 'foot-ankle'
        ? isPeds
          ? ['peds-tibia-ankle', 'peds-physeal', 'adult-ankle', 'adult-calcaneus']
          : ['adult-ankle', 'adult-calcaneus']
        : ['adult-spine'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 className="text-base font-semibold tracking-tight">{meta.title}</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {meta.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close zoom modal"
            className="rounded-lg p-1.5 transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* High-detail SVG canvas */}
        <div
          className="relative flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--bg-canvas)' }}
        >
          <div className="h-[340px] w-full max-w-[460px]">
            {region === 'hand-wrist' && (
              <svg viewBox="0 0 360 320" className="h-full w-full select-none" aria-label="Detailed hand and wrist anatomy">
                {/* Forearm radius & ulna */}
                <g
                  {...createHotspotHandlers(
                    isPeds ? 'peds-distal-radius' : 'adult-distal-radius',
                    handlePick,
                    setHoveredId,
                  )}
                  aria-pressed={selectedId === (isPeds ? 'peds-distal-radius' : 'adult-distal-radius')}
                  style={boneStyle(isPeds ? 'peds-distal-radius' : 'adult-distal-radius')}
                >
                  <path d="M116 310 L118 228 C118 216 124 202 132 198 L174 198 L176 226 L168 310 Z" />
                  <text x="145" y="258" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)" stroke="none" pointerEvents="none">
                    Distal
                  </text>
                  <text x="145" y="272" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)" stroke="none" pointerEvents="none">
                    Radius
                  </text>
                </g>

                {/* Open physis band in pediatric mode */}
                {isPeds && (
                  <line
                    x1="120"
                    y1="226"
                    x2="174"
                    y2="226"
                    stroke="#14b8a6"
                    strokeWidth="4"
                    strokeDasharray="5 3"
                    strokeLinecap="round"
                    pointerEvents="none"
                  />
                )}

                {/* Distal ulna (structural) */}
                <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.2">
                  <path d="M194 310 L194 218 C194 206 206 202 216 206 L220 218 L218 310 Z" />
                  <text x="207" y="266" textAnchor="middle" fontSize="10" fill="var(--text-muted)" stroke="none">
                    Ulna
                  </text>
                </g>

                {/* === SCAPHOID (clickable) === */}
                <g
                  {...createHotspotHandlers('adult-scaphoid', handlePick, setHoveredId)}
                  aria-pressed={selectedId === 'adult-scaphoid'}
                  style={boneStyle('adult-scaphoid')}
                >
                  <path d="M122 186 C116 172 124 156 140 156 C150 156 154 166 150 180 C146 192 128 196 122 186 Z" />
                </g>
                <text x="86" y="176" textAnchor="end" fontSize="10.5" fontWeight="600" fill="var(--accent-primary)" pointerEvents="none">
                  Scaphoid
                </text>
                <line x1="90" y1="173" x2="119" y2="173" stroke="var(--accent-primary)" strokeWidth="1" strokeDasharray="2 2" pointerEvents="none" />

                {/* Other carpals (structural) */}
                <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.1">
                  <ellipse cx="170" cy="176" rx="14" ry="11" />
                  <ellipse cx="198" cy="176" rx="13" ry="11" />
                  <ellipse cx="220" cy="184" rx="10" ry="9" />
                  <ellipse cx="122" cy="144" rx="12" ry="9" />
                  <ellipse cx="146" cy="144" rx="10" ry="9" />
                  <ellipse cx="172" cy="148" rx="15" ry="13" />
                  <ellipse cx="204" cy="150" rx="14" ry="12" />
                </g>

                {/* Metacarpals & Phalanges (structural) */}
                <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.1">
                  {/* Thumb */}
                  <rect x="86" y="106" width="14" height="36" rx="6" transform="rotate(-38 93 124)" />
                  <rect x="66" y="76" width="12" height="28" rx="5" transform="rotate(-34 72 90)" />
                  {/* Index */}
                  <rect x="128" y="84" width="12" height="50" rx="5" />
                  <rect x="129" y="42" width="11" height="36" rx="4.5" />
                  {/* Middle */}
                  <rect x="158" y="74" width="13" height="60" rx="5" />
                  <rect x="159" y="28" width="11" height="40" rx="4.5" />
                  {/* Ring */}
                  <rect x="188" y="82" width="12" height="54" rx="5" />
                  <rect x="189" y="40" width="10.5" height="36" rx="4.5" />
                  {/* Small */}
                  <rect x="216" y="96" width="11" height="46" rx="4.5" />
                  <rect x="217" y="60" width="9.5" height="30" rx="4" />
                </g>
              </svg>
            )}

            {region === 'foot-ankle' && (
              <svg viewBox="0 0 380 300" className="h-full w-full select-none" aria-label="Detailed foot and ankle lateral anatomy">
                {/* === ANKLE (Distal tibia / fibula / talar dome) === */}
                <g
                  {...createHotspotHandlers(
                    isPeds ? 'peds-tibia-ankle' : 'adult-ankle',
                    handlePick,
                    setHoveredId,
                  )}
                  aria-pressed={selectedId === (isPeds ? 'peds-tibia-ankle' : 'adult-ankle')}
                  style={boneStyle(isPeds ? 'peds-tibia-ankle' : 'adult-ankle')}
                >
                  {/* Distal tibia */}
                  <path d="M126 20 L176 20 L178 138 C166 150 138 152 124 140 Z" />
                  {/* Distal fibula / lateral malleolus */}
                  <path d="M112 20 L128 20 L126 164 C118 172 108 168 106 156 Z" />
                  <text x="152" y="82" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)" stroke="none" pointerEvents="none">
                    Ankle
                  </text>
                  <text x="152" y="96" textAnchor="middle" fontSize="10" fill="var(--text-secondary)" stroke="none" pointerEvents="none">
                    Malleoli
                  </text>
                </g>

                {isPeds && (
                  <line
                    x1="108"
                    y1="126"
                    x2="178"
                    y2="126"
                    stroke="#14b8a6"
                    strokeWidth="4"
                    strokeDasharray="5 3"
                    strokeLinecap="round"
                    pointerEvents="none"
                  />
                )}

                {/* Talus (structural) */}
                <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.2">
                  <path d="M126 156 C140 144 176 144 190 158 L206 176 L160 184 L132 174 Z" />
                  <text x="166" y="168" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)" stroke="none">
                    Talus
                  </text>
                </g>

                {/* === CALCANEUS (clickable) === */}
                <g
                  {...createHotspotHandlers('adult-calcaneus', handlePick, setHoveredId)}
                  aria-pressed={selectedId === 'adult-calcaneus'}
                  style={boneStyle('adult-calcaneus')}
                >
                  <path d="M72 214 C72 192 92 180 120 180 L166 184 L204 198 L194 244 L148 248 L112 248 C84 248 72 234 72 214 Z" />
                  <text x="134" y="220" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text-primary)" stroke="none" pointerEvents="none">
                    Calcaneus
                  </text>
                </g>

                {/* Midfoot & Forefoot (structural) */}
                <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.15">
                  <path d="M206 176 L232 178 L236 208 L204 206 Z" />
                  <path d="M198 208 L238 208 L244 238 L198 238 Z" />
                  <path d="M242 192 L322 216 L326 232 L242 218 Z" />
                  <path d="M244 220 L312 234 L314 246 L244 236 Z" />
                  <ellipse cx="336" cy="228" rx="14" ry="8" />
                </g>
              </svg>
            )}

            {region === 'spine' && (
              <svg viewBox="0 0 360 340" className="h-full w-full select-none" aria-label="Detailed lateral spine anatomy">
                <g
                  {...createHotspotHandlers('adult-spine', handlePick, setHoveredId)}
                  aria-pressed={selectedId === 'adult-spine'}
                  style={boneStyle('adult-spine')}
                >
                  {/* Cervical (C1-C7) */}
                  {[24, 38, 52, 66, 80, 94].map((y, idx) => (
                    <g key={`cerv-${y}`}>
                      <rect x={162 - idx * 2} y={y} width="30" height="10" rx="3" />
                      <path d={`M${192 - idx * 2} ${y + 3} L${212 - idx * 2} ${y + 7} L${210 - idx * 2} ${y + 11} L${192 - idx * 2} ${y + 8} Z`} />
                    </g>
                  ))}
                  {/* Thoracic (T1-T12 summary segments) */}
                  {[112, 130, 148, 166, 184, 202].map((y, idx) => (
                    <g key={`thor-${y}`}>
                      <rect x={150 + idx * 1.5} y={y} width="38" height="13" rx="3" />
                      <path d={`M${188 + idx * 1.5} ${y + 3} L${216 + idx * 1.5} ${y + 11} L${212 + idx * 1.5} ${y + 16} L${188 + idx * 1.5} ${y + 10} Z`} />
                    </g>
                  ))}
                  {/* Lumbar (L1-L5) */}
                  {[224, 244, 264, 284].map((y) => (
                    <g key={`lumb-${y}`}>
                      <rect x="148" y={y} width="46" height="15" rx="3.5" />
                      <path d={`M194 ${y + 4} L222 ${y + 6} L222 ${y + 13} L194 ${y + 12} Z`} />
                    </g>
                  ))}
                  {/* Sacrum */}
                  <path d="M150 304 L196 304 L192 328 L162 326 Z" />
                </g>

                {/* Anatomical level callouts */}
                <g pointerEvents="none" fontSize="11" fontWeight="600" fill="var(--text-secondary)">
                  <text x="132" y="64" textAnchor="end">Cervical (C1–C7)</text>
                  <line x1="138" y1="60" x2="152" y2="60" stroke="var(--border-strong)" strokeWidth="1" />
                  <text x="132" y="164" textAnchor="end">Thoracic (T1–T12)</text>
                  <line x1="138" y1="160" x2="148" y2="160" stroke="var(--border-strong)" strokeWidth="1" />
                  <text x="132" y="264" textAnchor="end">Lumbar (L1–L5)</text>
                  <line x1="138" y1="260" x2="144" y2="260" stroke="var(--border-strong)" strokeWidth="1" />
                  <text x="132" y="318" textAnchor="end">Sacrum</text>
                </g>
              </svg>
            )}
          </div>

          {hoveredId && (
            <div
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border px-3 py-1 text-xs font-medium shadow-md"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              {BONE_LABELS[hoveredId]}
            </div>
          )}
        </div>

        {/* Footer quick-select buttons */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Select a region to open fracture guide:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {quickTargets.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handlePick(id)}
                className="rounded-full border px-2.5 py-1 text-xs font-medium transition hover:opacity-90"
                style={{
                  backgroundColor: selectedId === id ? 'var(--accent-primary)' : 'var(--bg-surface-muted)',
                  borderColor: selectedId === id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: selectedId === id ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                {BONE_LABELS[id]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
