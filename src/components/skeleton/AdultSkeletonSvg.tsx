import type { KeyboardEvent } from 'react';
import type { BodyView, FractureId } from '../../types/fracture';

export interface SkeletonSvgCommonProps {
  view: BodyView;
  selectedId: FractureId | null;
  hoveredId: FractureId | null;
  onSelectFracture: (id: FractureId) => void;
  onHoverChange: (id: FractureId | null) => void;
}

export const BONE_LABELS: Record<FractureId, string> = {
  // Adult Upper
  'adult-clavicle': 'Clavicle',
  'adult-proximal-humerus': 'Proximal Humerus',
  'adult-humeral-shaft': 'Humeral Shaft',
  'adult-distal-humerus': 'Distal Humerus',
  'adult-radial-head': 'Radial Head & Neck',
  'adult-olecranon': 'Olecranon',
  'adult-forearm': 'Forearm (Radius / Ulna)',
  'adult-distal-radius': 'Distal Radius',
  'adult-scaphoid': 'Scaphoid (Wrist)',
  // Adult Lower / Pelvis / Spine
  'adult-spine': 'Spine (Cervical / TL)',
  'adult-pelvic-ring': 'Pelvic Ring',
  'adult-acetabulum': 'Acetabulum',
  'adult-femoral-neck': 'Femoral Neck',
  'adult-intertrochanteric': 'Intertrochanteric Hip',
  'adult-femoral-shaft': 'Femoral Shaft',
  'adult-tibial-plateau': 'Tibial Plateau',
  'adult-tibial-shaft': 'Tibial Shaft',
  'adult-ankle': 'Ankle (Malleoli)',
  'adult-calcaneus': 'Calcaneus (Heel)',
  // Pediatric
  'peds-physeal': 'Open Physis (Salter-Harris)',
  'peds-clavicle': 'Pediatric Clavicle',
  'peds-proximal-humerus': 'Pediatric Prox. Humerus',
  'peds-supracondylar': 'Supracondylar Humerus',
  'peds-lateral-condyle': 'Lateral Condyle',
  'peds-medial-epicondyle': 'Medial Epicondyle',
  'peds-forearm': 'Pediatric Forearm',
  'peds-distal-radius': 'Pediatric Distal Radius',
  'peds-femoral-shaft': 'Pediatric Femoral Shaft',
  'peds-tibia-ankle': 'Pediatric Tibia / Ankle',
};

export function createHotspotHandlers(
  id: FractureId,
  onSelectFracture: (id: FractureId) => void,
  onHoverChange: (id: FractureId | null) => void,
) {
  return {
    'data-fracture-id': id,
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': BONE_LABELS[id],
    onClick: () => onSelectFracture(id),
    onMouseEnter: () => onHoverChange(id),
    onMouseLeave: () => onHoverChange(null),
    onFocus: () => onHoverChange(id),
    onBlur: () => onHoverChange(null),
    onKeyDown: (e: KeyboardEvent<SVGElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectFracture(id);
      }
    },
  };
}

export function AdultSkeletonSvg({
  view,
  selectedId,
  hoveredId,
  onSelectFracture,
  onHoverChange,
}: SkeletonSvgCommonProps) {
  const isPost = view === 'posterior';

  const boneStyle = (id: FractureId, secondaryOnView = false) => {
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
      strokeWidth: active ? 2.4 : hovered ? 1.9 : 1.25,
      opacity: active || hovered ? 1 : secondaryOnView ? 0.72 : 1,
      cursor: 'pointer',
      outline: 'none',
      transition: 'fill 140ms ease, stroke 140ms ease, opacity 140ms ease, filter 140ms ease',
      filter: active
        ? 'drop-shadow(0 0 6px var(--accent-primary))'
        : hovered
          ? 'drop-shadow(0 0 4px var(--bone-highlight))'
          : undefined,
    };
  };

  const hotspotRing = (id: FractureId, cx: number, cy: number, r = 9) => {
    const active = selectedId === id;
    const hovered = hoveredId === id;
    if (!active && !hovered) return null;
    return (
      <g pointerEvents="none">
        <circle
          cx={cx}
          cy={cy}
          r={active ? r + 4 : r + 2}
          fill="none"
          stroke={active ? 'var(--accent-primary)' : 'var(--bone-highlight)'}
          strokeWidth={active ? 1.8 : 1.2}
          strokeOpacity={active ? 0.75 : 0.55}
          strokeDasharray={active ? undefined : '3 2'}
        />
        {active && (
          <circle
            cx={cx}
            cy={cy}
            r={r + 8}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={1.1}
            strokeOpacity={0.35}
          >
            <animate attributeName="r" values={`${r + 3};${r + 11};${r + 3}`} dur="1.9s" repeatCount="indefinite" />
            <animate attributeName="stroke-opacity" values="0.65;0.08;0.65" dur="1.9s" repeatCount="indefinite" />
          </circle>
        )}
      </g>
    );
  };

  // Patient anatomical side orientation labels
  const leftSideLabel = isPost ? 'L' : 'R';
  const rightSideLabel = isPost ? 'R' : 'L';

  return (
    <svg
      viewBox="0 0 360 720"
      className="h-full w-full select-none"
      role="img"
      aria-label={`Adult skeleton ${view} view`}
    >
      <defs>
        <radialGradient id="adult-silhouette-grad" cx="50%" cy="32%" r="60%">
          <stop offset="0%" stopColor="var(--bone-stroke)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="var(--bone-stroke)" stopOpacity="0.015" />
        </radialGradient>
        <filter id="bone-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.08" />
        </filter>
      </defs>

      {/* Subtle clinical orientation frame */}
      <line
        x1="180"
        y1="16"
        x2="180"
        y2="704"
        stroke="var(--border-strong)"
        strokeWidth="0.75"
        strokeDasharray="4 6"
        opacity="0.45"
        pointerEvents="none"
      />
      <text
        x="24"
        y="32"
        fontSize="12"
        fontWeight="700"
        fill="var(--text-muted)"
        letterSpacing="0.08em"
        pointerEvents="none"
      >
        {leftSideLabel}
      </text>
      <text
        x="336"
        y="32"
        textAnchor="end"
        fontSize="12"
        fontWeight="700"
        fill="var(--text-muted)"
        letterSpacing="0.08em"
        pointerEvents="none"
      >
        {rightSideLabel}
      </text>
      <text
        x="180"
        y="24"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="600"
        fill="var(--text-muted)"
        letterSpacing="0.14em"
        pointerEvents="none"
      >
        {isPost ? 'POSTERIOR' : 'ANTERIOR'}
      </text>

      {/* Soft-tissue anatomical silhouette */}
      <g fill="url(#adult-silhouette-grad)" stroke="var(--border-strong)" strokeWidth="0.75" opacity="0.65" pointerEvents="none">
        <path d="M180 38 C206 38 220 58 218 82 C216 102 204 114 198 118 L198 134 C228 140 256 150 268 170 L292 254 L314 334 C318 348 316 364 312 376 L300 374 C296 356 290 338 282 324 L264 260 L248 202 L240 202 C238 232 232 268 230 296 C234 322 242 350 244 378 L234 468 L224 568 L222 648 C228 662 236 676 238 690 C222 694 204 694 198 682 L198 654 L196 566 L190 468 L180 398 L170 468 L164 566 L162 654 L162 682 C156 694 138 694 122 690 C124 676 132 662 138 648 L136 568 L126 468 L116 378 C118 350 126 322 130 296 C128 268 122 232 120 202 L112 202 L96 260 L78 324 C70 338 64 356 60 374 L48 376 C44 364 42 348 46 334 L68 254 L92 170 C104 150 132 140 162 134 L162 118 C156 114 144 102 142 82 C140 58 154 38 180 38 Z" />
      </g>

      {/* Non-interactive structural skeleton base (Skull, Ribs, Sternum / Scapulae) */}
      <g filter="url(#bone-shadow)">
        {/* Skull */}
        <g pointerEvents="none">
          <path
            d="M180 42 C202 42 214 58 212 78 C210 92 202 104 196 112 C192 118 186 122 180 122 C174 122 168 118 164 112 C158 104 150 92 148 78 C146 58 158 42 180 42 Z"
            fill="var(--bone-fill)"
            stroke="var(--bone-stroke)"
            strokeWidth="1.25"
          />
          {!isPost ? (
            <>
              <ellipse cx="169" cy="76" rx="7.5" ry="6" fill="var(--bg-surface-muted)" stroke="var(--bone-stroke)" strokeWidth="1" />
              <ellipse cx="191" cy="76" rx="7.5" ry="6" fill="var(--bg-surface-muted)" stroke="var(--bone-stroke)" strokeWidth="1" />
              <path d="M180 82 L176 92 L184 92 Z" fill="var(--bg-surface-muted)" stroke="var(--bone-stroke)" strokeWidth="0.9" />
              <path d="M167 104 Q180 110 193 104" fill="none" stroke="var(--bone-stroke)" strokeWidth="0.95" opacity="0.8" />
              <path d="M172 104 L172 108 M176 105 L176 109 M180 106 L180 110 M184 105 L184 109 M188 104 L188 108" stroke="var(--bone-stroke)" strokeWidth="0.7" opacity="0.65" />
            </>
          ) : (
            <>
              <path d="M160 92 Q180 102 200 92" fill="none" stroke="var(--bone-stroke)" strokeWidth="0.9" opacity="0.55" />
              <path d="M180 56 L180 96" fill="none" stroke="var(--bone-stroke)" strokeWidth="0.75" strokeDasharray="3 3" opacity="0.4" />
            </>
          )}
        </g>

        {/* Scapulae (prominent posterior, subtle background anterior) */}
        <g pointerEvents="none" opacity={isPost ? 0.96 : 0.35}>
          <path
            d="M126 154 L158 164 L154 218 L138 228 L122 184 Z"
            fill="var(--bone-fill)"
            stroke="var(--bone-stroke)"
            strokeWidth={isPost ? 1.2 : 0.85}
          />
          <path
            d="M234 154 L202 164 L206 218 L222 228 L238 184 Z"
            fill="var(--bone-fill)"
            stroke="var(--bone-stroke)"
            strokeWidth={isPost ? 1.2 : 0.85}
          />
          {isPost && (
            <>
              <path d="M123 169 Q142 164 158 172" fill="none" stroke="var(--bone-stroke)" strokeWidth="1.2" />
              <path d="M237 169 Q218 164 202 172" fill="none" stroke="var(--bone-stroke)" strokeWidth="1.2" />
            </>
          )}
        </g>

        {/* Ribcage */}
        <g pointerEvents="none" fill="none" stroke="var(--bone-stroke)" strokeLinecap="round" opacity={isPost ? 0.72 : 0.88}>
          {[
            [156, 158, 128, 166],
            [154, 170, 123, 180],
            [154, 183, 120, 195],
            [155, 196, 120, 210],
            [157, 209, 122, 224],
            [160, 222, 127, 238],
            [163, 235, 134, 250],
            [168, 248, 144, 260],
          ].map(([x1, y1, x2, y2], idx) => (
            <g key={idx}>
              <path
                d={`M${x1} ${y1} Q${x2 - 4} ${y1 + 2} ${x2} ${y2}`}
                strokeWidth="3.2"
                stroke="var(--bone-fill)"
              />
              <path
                d={`M${x1} ${y1} Q${x2 - 4} ${y1 + 2} ${x2} ${y2}`}
                strokeWidth="0.95"
              />
              <path
                d={`M${360 - x1} ${y1} Q${360 - (x2 - 4)} ${y1 + 2} ${360 - x2} ${y2}`}
                strokeWidth="3.2"
                stroke="var(--bone-fill)"
              />
              <path
                d={`M${360 - x1} ${y1} Q${360 - (x2 - 4)} ${y1 + 2} ${360 - x2} ${y2}`}
                strokeWidth="0.95"
              />
            </g>
          ))}
          {!isPost && (
            <path
              d="M174 156 L186 156 L184 226 L180 238 L176 226 Z"
              fill="var(--bone-fill)"
              stroke="var(--bone-stroke)"
              strokeWidth="1.1"
            />
          )}
        </g>

        {/* === INTERACTIVE: SPINE (adult-spine) === */}
        <g
          {...createHotspotHandlers('adult-spine', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-spine'}
          style={boneStyle('adult-spine', !isPost)}
        >
          {/* Vertebral column clickable hit-area */}
          <rect x="169" y="124" width="22" height="190" rx="6" fill="transparent" stroke="none" />
          {/* Cervical */}
          {[126, 134, 142, 150].map((y) => (
            <rect key={`c-${y}`} x="174" y={y} width="12" height="6" rx="2" />
          ))}
          {/* Thoracic */}
          {[160, 170, 180, 190, 200, 210, 220, 230, 240].map((y) => (
            <rect key={`t-${y}`} x="173" y={y} width="14" height="7.5" rx="2" />
          ))}
          {/* Lumbar */}
          {[252, 265, 278, 291, 304].map((y) => (
            <rect key={`l-${y}`} x="171" y={y} width="18" height="10" rx="2.5" />
          ))}
          {/* Spinous processes emphasized in posterior view */}
          {isPost &&
            [129, 137, 145, 153, 164, 174, 184, 194, 204, 214, 224, 234, 244, 257, 270, 283, 296, 309].map((y) => (
              <circle key={`sp-${y}`} cx="180" cy={y} r="1.8" fill="var(--bone-stroke)" opacity="0.8" />
            ))}
        </g>

        {/* === INTERACTIVE: CLAVICLE (adult-clavicle) === */}
        <g
          {...createHotspotHandlers('adult-clavicle', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-clavicle'}
          style={boneStyle('adult-clavicle', isPost)}
        >
          <path d="M174 152 C158 148 140 148 122 156 C120 157 120 162 124 162 C140 155 158 156 174 159 Z" />
          <path d="M186 152 C202 148 220 148 238 156 C240 157 240 162 236 162 C220 155 202 156 186 159 Z" />
        </g>

        {/* === INTERACTIVE: PELVIC RING (adult-pelvic-ring) === */}
        <g
          {...createHotspotHandlers('adult-pelvic-ring', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-pelvic-ring'}
          style={boneStyle('adult-pelvic-ring')}
        >
          {/* Iliac wings & pubic/ischial ring */}
          <path d="M180 318 L192 318 L224 306 C236 312 242 332 232 356 L214 366 L208 386 L186 386 L180 374 L174 386 L152 386 L146 366 L128 356 C118 332 124 312 136 306 L168 318 Z" />
          {/* Sacrum midline detail */}
          <path d="M168 316 L192 316 L186 350 L180 356 L174 350 Z" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="0.9" opacity="0.7" />
          {/* Obturator foramina */}
          <ellipse cx="163" cy="374" rx="7" ry="6" fill="var(--bg-surface)" stroke="var(--bone-stroke)" strokeWidth="0.9" />
          <ellipse cx="197" cy="374" rx="7" ry="6" fill="var(--bg-surface)" stroke="var(--bone-stroke)" strokeWidth="0.9" />
        </g>

        {/* === INTERACTIVE: ACETABULUM (adult-acetabulum) === */}
        <g
          {...createHotspotHandlers('adult-acetabulum', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-acetabulum'}
          style={boneStyle('adult-acetabulum')}
        >
          <path d="M134 354 A13 13 0 1 1 154 370" strokeWidth="4.2" fill="none" />
          <circle cx="143" cy="362" r="8" />
          <path d="M226 354 A13 13 0 1 0 206 370" strokeWidth="4.2" fill="none" />
          <circle cx="217" cy="362" r="8" />
        </g>

        {/* === UPPER LIMBS (Left & Right bilateral) === */}
        {/* Proximal Humerus */}
        <g
          {...createHotspotHandlers('adult-proximal-humerus', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-proximal-humerus'}
          style={boneStyle('adult-proximal-humerus')}
        >
          <path d="M126 164 C116 158 106 166 108 180 L102 204 L118 206 L124 184 C130 180 132 170 126 164 Z" />
          <path d="M234 164 C244 158 254 166 252 180 L258 204 L242 206 L236 184 C230 180 228 170 234 164 Z" />
        </g>

        {/* Humeral Shaft */}
        <g
          {...createHotspotHandlers('adult-humeral-shaft', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-humeral-shaft'}
          style={boneStyle('adult-humeral-shaft')}
        >
          <path d="M102 206 L118 208 L108 260 L92 256 Z" />
          <path d="M258 206 L242 208 L252 260 L268 256 Z" />
        </g>

        {/* Distal Humerus */}
        <g
          {...createHotspotHandlers('adult-distal-humerus', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-distal-humerus'}
          style={boneStyle('adult-distal-humerus')}
        >
          <path d="M92 256 L108 260 L110 278 C104 282 90 282 84 276 L88 264 Z" />
          <path d="M268 256 L252 260 L250 278 C256 282 270 282 276 276 L272 264 Z" />
        </g>

        {/* Olecranon (posterior primary, also reachable on anterior) */}
        <g
          {...createHotspotHandlers('adult-olecranon', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-olecranon'}
          style={boneStyle('adult-olecranon', !isPost)}
        >
          <ellipse cx="98" cy="282" rx={isPost ? 7.5 : 5.5} ry={isPost ? 6.5 : 4.5} />
          <ellipse cx="262" cy="282" rx={isPost ? 7.5 : 5.5} ry={isPost ? 6.5 : 4.5} />
        </g>

        {/* Radial Head & Neck */}
        <g
          {...createHotspotHandlers('adult-radial-head', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-radial-head'}
          style={boneStyle('adult-radial-head')}
        >
          <rect x="81" y="280" width="9" height="12" rx="3" transform="rotate(14 85 286)" />
          <rect x="270" y="280" width="9" height="12" rx="3" transform="rotate(-14 275 286)" />
        </g>

        {/* Forearm (Radius & Ulna Shafts) */}
        <g
          {...createHotspotHandlers('adult-forearm', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-forearm'}
          style={boneStyle('adult-forearm')}
        >
          {/* Left arm (patient R on ant) */}
          <path d="M81 293 L88 294 L76 340 L69 338 Z" />
          <path d="M93 292 L99 294 L86 342 L80 340 Z" />
          {/* Right arm */}
          <path d="M279 293 L272 294 L284 340 L291 338 Z" />
          <path d="M267 292 L261 294 L274 342 L280 340 Z" />
        </g>

        {/* Distal Radius */}
        <g
          {...createHotspotHandlers('adult-distal-radius', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-distal-radius'}
          style={boneStyle('adult-distal-radius')}
        >
          <path d="M68 338 L85 342 L82 356 L64 352 Z" />
          <path d="M292 338 L275 342 L278 356 L296 352 Z" />
        </g>

        {/* Scaphoid / Wrist */}
        <g
          {...createHotspotHandlers('adult-scaphoid', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-scaphoid'}
          style={boneStyle('adult-scaphoid')}
        >
          <circle cx="67" cy="360" r="5.5" />
          <circle cx="293" cy="360" r="5.5" />
        </g>

        {/* Hands (non-interactive metacarpals/phalanges) */}
        <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="0.9">
          <path d="M62 362 L79 362 L77 386 L72 388 L68 378 L63 386 L58 382 L58 368 Z" />
          <path d="M298 362 L281 362 L283 386 L288 388 L292 378 L297 386 L302 382 L302 368 Z" />
        </g>

        {/* === LOWER LIMBS (Left & Right bilateral) === */}
        {/* Femoral Neck */}
        <g
          {...createHotspotHandlers('adult-femoral-neck', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-femoral-neck'}
          style={boneStyle('adult-femoral-neck')}
        >
          <path d="M138 364 L148 368 L142 386 L128 382 Z" />
          <path d="M222 364 L212 368 L218 386 L232 382 Z" />
        </g>

        {/* Intertrochanteric Hip */}
        <g
          {...createHotspotHandlers('adult-intertrochanteric', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-intertrochanteric'}
          style={boneStyle('adult-intertrochanteric')}
        >
          <path d="M124 378 L144 384 L146 410 L122 408 Z" />
          <path d="M236 378 L216 384 L214 410 L238 408 Z" />
        </g>

        {/* Femoral Shaft */}
        <g
          {...createHotspotHandlers('adult-femoral-shaft', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-femoral-shaft'}
          style={boneStyle('adult-femoral-shaft')}
        >
          <path d="M124 410 L144 410 L152 508 L130 508 Z" />
          <path d="M236 410 L216 410 L208 508 L230 508 Z" />
        </g>

        {/* Distal Femur Condyles & Patella (structural) */}
        <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.1">
          <path d="M129 508 L153 508 L156 524 C150 530 132 530 126 524 Z" />
          <path d="M231 508 L207 508 L204 524 C210 530 228 530 234 524 Z" />
          {!isPost && (
            <>
              <ellipse cx="141" cy="521" rx="6.5" ry="7.5" fill="var(--bg-surface-muted)" />
              <ellipse cx="219" cy="521" rx="6.5" ry="7.5" fill="var(--bg-surface-muted)" />
            </>
          )}
        </g>

        {/* Tibial Plateau */}
        <g
          {...createHotspotHandlers('adult-tibial-plateau', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-tibial-plateau'}
          style={boneStyle('adult-tibial-plateau')}
        >
          <path d="M128 532 L156 532 L154 552 L132 552 Z" />
          <path d="M232 532 L204 532 L206 552 L228 552 Z" />
        </g>

        {/* Fibula (non-interactive structural accompaniment) */}
        <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1">
          <path d="M126 544 L131 544 L133 644 L128 644 Z" />
          <path d="M234 544 L229 544 L227 644 L232 644 Z" />
        </g>

        {/* Tibial Shaft */}
        <g
          {...createHotspotHandlers('adult-tibial-shaft', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-tibial-shaft'}
          style={boneStyle('adult-tibial-shaft')}
        >
          <path d="M134 552 L154 552 L152 638 L138 638 Z" />
          <path d="M226 552 L206 552 L208 638 L222 638 Z" />
        </g>

        {/* Ankle / Malleoli */}
        <g
          {...createHotspotHandlers('adult-ankle', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-ankle'}
          style={boneStyle('adult-ankle')}
        >
          <path d="M129 638 L156 638 L158 656 L128 656 Z" />
          <path d="M231 638 L204 638 L202 656 L232 656 Z" />
        </g>

        {/* Calcaneus / Heel (posterior primary, also reachable on anterior) */}
        <g
          {...createHotspotHandlers('adult-calcaneus', onSelectFracture, onHoverChange)}
          aria-pressed={selectedId === 'adult-calcaneus'}
          style={boneStyle('adult-calcaneus', !isPost)}
        >
          <path d="M132 658 L156 658 L154 676 C146 680 134 679 130 672 Z" />
          <path d="M228 658 L204 658 L206 676 C214 680 226 679 230 672 Z" />
        </g>

        {/* Forefoot rays (non-interactive) */}
        <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="0.9">
          <path d="M130 676 L156 676 L158 692 C148 695 130 694 126 688 Z" />
          <path d="M230 676 L204 676 L202 692 C212 695 230 694 234 688 Z" />
        </g>
      </g>

      {/* Active / Hover pulse rings */}
      {hotspotRing('adult-clavicle', 148, 155, 11)}
      {hotspotRing('adult-clavicle', 212, 155, 11)}
      {hotspotRing('adult-proximal-humerus', 117, 184, 13)}
      {hotspotRing('adult-proximal-humerus', 243, 184, 13)}
      {hotspotRing('adult-humeral-shaft', 105, 232, 12)}
      {hotspotRing('adult-humeral-shaft', 255, 232, 12)}
      {hotspotRing('adult-distal-humerus', 97, 268, 11)}
      {hotspotRing('adult-distal-humerus', 263, 268, 11)}
      {hotspotRing('adult-olecranon', 98, 282, 8)}
      {hotspotRing('adult-olecranon', 262, 282, 8)}
      {hotspotRing('adult-radial-head', 85, 286, 7)}
      {hotspotRing('adult-radial-head', 275, 286, 7)}
      {hotspotRing('adult-forearm', 84, 316, 12)}
      {hotspotRing('adult-forearm', 276, 316, 12)}
      {hotspotRing('adult-distal-radius', 74, 347, 10)}
      {hotspotRing('adult-distal-radius', 286, 347, 10)}
      {hotspotRing('adult-scaphoid', 67, 360, 7)}
      {hotspotRing('adult-scaphoid', 293, 360, 7)}
      {hotspotRing('adult-spine', 180, 224, 18)}
      {hotspotRing('adult-pelvic-ring', 180, 348, 28)}
      {hotspotRing('adult-acetabulum', 143, 362, 12)}
      {hotspotRing('adult-acetabulum', 217, 362, 12)}
      {hotspotRing('adult-femoral-neck', 138, 375, 11)}
      {hotspotRing('adult-femoral-neck', 222, 375, 11)}
      {hotspotRing('adult-intertrochanteric', 134, 396, 12)}
      {hotspotRing('adult-intertrochanteric', 226, 396, 12)}
      {hotspotRing('adult-femoral-shaft', 137, 458, 15)}
      {hotspotRing('adult-femoral-shaft', 223, 458, 15)}
      {hotspotRing('adult-tibial-plateau', 142, 542, 12)}
      {hotspotRing('adult-tibial-plateau', 218, 542, 12)}
      {hotspotRing('adult-tibial-shaft', 145, 594, 14)}
      {hotspotRing('adult-tibial-shaft', 215, 594, 14)}
      {hotspotRing('adult-ankle', 143, 647, 12)}
      {hotspotRing('adult-ankle', 217, 647, 12)}
      {hotspotRing('adult-calcaneus', 143, 667, 11)}
      {hotspotRing('adult-calcaneus', 217, 667, 11)}
    </svg>
  );
}
