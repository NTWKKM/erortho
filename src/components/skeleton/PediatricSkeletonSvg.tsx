import type { SkeletonSvgCommonProps } from './AdultSkeletonSvg';
import { createHotspotHandlers } from './AdultSkeletonSvg';
import type { FractureId } from '../../types/fracture';

export function PediatricSkeletonSvg({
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
      strokeWidth: active ? 2.5 : hovered ? 1.9 : 1.3,
      opacity: active || hovered ? 1 : secondaryOnView ? 0.78 : 1,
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

  const physisActive = selectedId === 'peds-physeal' || hoveredId === 'peds-physeal';

  const physisBand = (x1: number, y1: number, x2: number, y2: number, key: string) => (
    <g key={key} pointerEvents="none">
      {/* Glow halo */}
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#14b8a6"
        strokeWidth={physisActive ? 8 : 5.5}
        strokeLinecap="round"
        opacity={physisActive ? 0.45 : 0.25}
      />
      {/* Crisp open growth plate line */}
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={selectedId === 'peds-physeal' ? '#0f766e' : '#2dd4bf'}
        strokeWidth={physisActive ? 3.2 : 2.3}
        strokeLinecap="round"
        strokeDasharray="3 2"
      />
    </g>
  );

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
          strokeOpacity={0.75}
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
            <animate attributeName="r" values={`${r + 3};${r + 10};${r + 3}`} dur="1.9s" repeatCount="indefinite" />
            <animate attributeName="stroke-opacity" values="0.65;0.08;0.65" dur="1.9s" repeatCount="indefinite" />
          </circle>
        )}
      </g>
    );
  };

  const leftSideLabel = isPost ? 'L' : 'R';
  const rightSideLabel = isPost ? 'R' : 'L';

  return (
    <svg
      viewBox="0 0 360 600"
      className="h-full w-full select-none"
      role="img"
      aria-label={`Pediatric skeleton ${view} view with open physes highlighted`}
    >
      <defs>
        <radialGradient id="peds-silhouette-grad" cx="50%" cy="30%" r="60%">
          <stop offset="0%" stopColor="var(--bone-stroke)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="var(--bone-stroke)" stopOpacity="0.015" />
        </radialGradient>
      </defs>

      {/* Centerline & Orientation */}
      <line
        x1="180"
        y1="16"
        x2="180"
        y2="584"
        stroke="var(--border-strong)"
        strokeWidth="0.75"
        strokeDasharray="4 6"
        opacity="0.45"
        pointerEvents="none"
      />
      <text x="24" y="32" fontSize="12" fontWeight="700" fill="var(--text-muted)" letterSpacing="0.08em" pointerEvents="none">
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
        {isPost ? 'PEDIATRIC · POSTERIOR' : 'PEDIATRIC · ANTERIOR'}
      </text>

      {/* Interactive Open Physes Legend Pill */}
      <g
        {...createHotspotHandlers('peds-physeal', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-physeal'}
        style={{ cursor: 'pointer', outline: 'none' }}
      >
        <rect
          x="102"
          y="34"
          width="156"
          height="22"
          rx="11"
          fill={selectedId === 'peds-physeal' ? '#0f766e' : 'var(--status-nonop-bg)'}
          stroke="#14b8a6"
          strokeWidth={selectedId === 'peds-physeal' ? 2 : 1.1}
        />
        <line
          x1="114"
          y1="45"
          x2="132"
          y2="45"
          stroke={selectedId === 'peds-physeal' ? '#ffffff' : '#0d9488'}
          strokeWidth="2.8"
          strokeDasharray="3 2"
          strokeLinecap="round"
        />
        <text
          x="139"
          y="48.5"
          fontSize="9.5"
          fontWeight="600"
          fill={selectedId === 'peds-physeal' ? '#ffffff' : 'var(--status-nonop)'}
        >
          Open Physes Highlighted
        </text>
      </g>

      {/* Pediatric soft-tissue silhouette (larger head-to-body ratio, shorter limbs) */}
      <g fill="url(#peds-silhouette-grad)" stroke="var(--border-strong)" strokeWidth="0.75" opacity="0.65" pointerEvents="none">
        <path d="M180 68 C216 68 232 94 228 124 C224 148 208 164 200 168 L200 180 C226 184 248 194 258 214 L276 280 L294 338 C298 350 296 362 292 372 L282 370 C276 354 270 338 264 324 L248 278 L236 234 L228 234 C226 260 222 290 220 314 C226 336 232 360 232 382 L222 444 L214 506 L214 548 C220 558 226 568 228 576 C214 580 200 580 194 570 L194 548 L192 496 L188 438 L180 398 L172 438 L168 496 L166 548 L166 570 C160 580 146 580 132 576 C134 568 140 558 146 548 L146 506 L138 444 L128 382 C128 360 134 336 140 314 C138 290 134 260 132 234 L124 234 L112 278 L96 324 C90 338 84 354 78 370 L68 372 C64 362 62 350 66 338 L84 280 L102 214 C112 194 134 184 160 180 L160 168 C152 164 136 148 132 124 C128 94 144 68 180 68 Z" />
      </g>

      {/* Pediatric Skull (proportionally larger) */}
      <g pointerEvents="none">
        <path
          d="M180 72 C210 72 224 94 221 120 C218 140 208 156 198 164 C192 169 186 172 180 172 C174 172 168 169 162 164 C152 156 142 140 139 120 C136 94 150 72 180 72 Z"
          fill="var(--bone-fill)"
          stroke="var(--bone-stroke)"
          strokeWidth="1.3"
        />
        {!isPost ? (
          <>
            <ellipse cx="166" cy="118" rx="9" ry="8" fill="var(--bg-surface-muted)" stroke="var(--bone-stroke)" strokeWidth="1" />
            <ellipse cx="194" cy="118" rx="9" ry="8" fill="var(--bg-surface-muted)" stroke="var(--bone-stroke)" strokeWidth="1" />
            <path d="M180 128 L176 138 L184 138 Z" fill="var(--bg-surface-muted)" stroke="var(--bone-stroke)" strokeWidth="0.9" />
            <path d="M167 150 Q180 156 193 150" fill="none" stroke="var(--bone-stroke)" strokeWidth="0.9" opacity="0.75" />
          </>
        ) : (
          <path d="M156 132 Q180 144 204 132" fill="none" stroke="var(--bone-stroke)" strokeWidth="0.9" opacity="0.55" />
        )}
      </g>

      {/* Scapulae */}
      <g pointerEvents="none" opacity={isPost ? 0.92 : 0.32}>
        <path d="M132 198 L160 206 L158 246 L142 254 L128 220 Z" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1" />
        <path d="M228 198 L200 206 L202 246 L218 254 L232 220 Z" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1" />
      </g>

      {/* Spine & Ribcage (non-interactive structural) */}
      <g pointerEvents="none">
        {[178, 187, 196, 206, 216, 226, 236, 246, 256, 266, 276, 286, 296, 306].map((y, i) => (
          <rect
            key={y}
            x={i > 9 ? 172 : 174}
            y={y}
            width={i > 9 ? 16 : 12}
            height="7"
            rx="2"
            fill="var(--bone-fill)"
            stroke="var(--bone-stroke)"
            strokeWidth="1"
          />
        ))}
        {[
          [162, 202, 134, 210],
          [160, 214, 130, 224],
          [160, 226, 128, 238],
          [162, 238, 130, 252],
          [164, 250, 134, 264],
          [168, 262, 142, 274],
        ].map(([x1, y1, x2, y2], idx) => (
          <g key={idx} fill="none" strokeLinecap="round" opacity={isPost ? 0.7 : 0.9}>
            <path d={`M${x1} ${y1} Q${x2 - 4} ${y1 + 2} ${x2} ${y2}`} stroke="var(--bone-fill)" strokeWidth="3.2" />
            <path d={`M${x1} ${y1} Q${x2 - 4} ${y1 + 2} ${x2} ${y2}`} stroke="var(--bone-stroke)" strokeWidth="0.95" />
            <path d={`M${360 - x1} ${y1} Q${360 - (x2 - 4)} ${y1 + 2} ${360 - x2} ${y2}`} stroke="var(--bone-fill)" strokeWidth="3.2" />
            <path d={`M${360 - x1} ${y1} Q${360 - (x2 - 4)} ${y1 + 2} ${360 - x2} ${y2}`} stroke="var(--bone-stroke)" strokeWidth="0.95" />
          </g>
        ))}
      </g>

      {/* Pediatric Pelvis (structural with open triradiate cartilage hint) */}
      <g pointerEvents="none">
        <path
          d="M180 318 L192 318 L216 308 C226 314 230 330 222 348 L206 356 L202 372 L184 372 L180 364 L176 372 L158 372 L154 356 L138 348 C130 330 134 314 144 308 L168 318 Z"
          fill="var(--bone-fill)"
          stroke="var(--bone-stroke)"
          strokeWidth="1.15"
        />
        <ellipse cx="166" cy="361" rx="5.5" ry="5" fill="var(--bg-surface)" stroke="var(--bone-stroke)" strokeWidth="0.85" />
        <ellipse cx="194" cy="361" rx="5.5" ry="5" fill="var(--bg-surface)" stroke="var(--bone-stroke)" strokeWidth="0.85" />
      </g>

      {/* === INTERACTIVE: PEDIATRIC CLAVICLE (peds-clavicle) === */}
      <g
        {...createHotspotHandlers('peds-clavicle', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-clavicle'}
        style={boneStyle('peds-clavicle', isPost)}
      >
        <path d="M174 195 C158 192 142 192 128 199 C126 200 126 205 130 205 C144 199 158 200 174 202 Z" />
        <path d="M186 195 C202 192 218 192 232 199 C234 200 234 205 230 205 C216 199 202 200 186 202 Z" />
      </g>

      {/* === INTERACTIVE: PEDIATRIC PROXIMAL HUMERUS (peds-proximal-humerus) === */}
      <g
        {...createHotspotHandlers('peds-proximal-humerus', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-proximal-humerus'}
        style={boneStyle('peds-proximal-humerus')}
      >
        <path d="M128 205 C118 199 109 206 111 220 L105 240 L121 242 L127 224 C132 218 134 210 128 205 Z" />
        <path d="M232 205 C242 199 251 206 249 220 L255 240 L239 242 L233 224 C228 218 226 210 232 205 Z" />
      </g>

      {/* Humeral shaft (non-interactive connector) */}
      <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.1">
        <path d="M105 242 L120 244 L112 276 L97 274 Z" />
        <path d="M255 242 L240 244 L248 276 L263 274 Z" />
      </g>

      {/* === INTERACTIVE: SUPRACONDYLAR HUMERUS (peds-supracondylar) === */}
      <g
        {...createHotspotHandlers('peds-supracondylar', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-supracondylar'}
        style={boneStyle('peds-supracondylar')}
      >
        <path d="M96 274 L112 276 L112 290 L92 288 Z" />
        <path d="M264 274 L248 276 L248 290 L268 288 Z" />
      </g>

      {/* === INTERACTIVE: LATERAL CONDYLE (peds-lateral-condyle) === */}
      <g
        {...createHotspotHandlers('peds-lateral-condyle', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-lateral-condyle'}
        style={boneStyle('peds-lateral-condyle')}
      >
        <circle cx="91" cy="295" r="7" />
        <circle cx="269" cy="295" r="7" />
      </g>

      {/* === INTERACTIVE: MEDIAL EPICONDYLE (peds-medial-epicondyle) === */}
      <g
        {...createHotspotHandlers('peds-medial-epicondyle', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-medial-epicondyle'}
        style={boneStyle('peds-medial-epicondyle')}
      >
        <circle cx="111" cy="295" r="7" />
        <circle cx="249" cy="295" r="7" />
      </g>

      {/* === INTERACTIVE: PEDIATRIC FOREARM (peds-forearm) === */}
      <g
        {...createHotspotHandlers('peds-forearm', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-forearm'}
        style={boneStyle('peds-forearm')}
      >
        <path d="M89 304 L95 305 L84 338 L78 336 Z" />
        <path d="M100 304 L106 305 L94 339 L88 337 Z" />
        <path d="M271 304 L265 305 L276 338 L282 336 Z" />
        <path d="M260 304 L254 305 L266 339 L272 337 Z" />
      </g>

      {/* === INTERACTIVE: PEDIATRIC DISTAL RADIUS (peds-distal-radius) === */}
      <g
        {...createHotspotHandlers('peds-distal-radius', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-distal-radius'}
        style={boneStyle('peds-distal-radius')}
      >
        <path d="M77 338 L94 341 L90 355 L72 352 Z" />
        <path d="M283 338 L266 341 L270 355 L288 352 Z" />
      </g>

      {/* Hands */}
      <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="0.9">
        <path d="M71 356 L87 358 L84 378 L74 378 L68 370 Z" />
        <path d="M289 356 L273 358 L276 378 L286 378 L292 370 Z" />
      </g>

      {/* Hip / Proximal femur (structural) */}
      <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.1">
        <path d="M138 356 L154 360 L152 384 L132 384 Z" />
        <path d="M222 356 L206 360 L208 384 L228 384 Z" />
      </g>

      {/* === INTERACTIVE: PEDIATRIC FEMORAL SHAFT (peds-femoral-shaft) === */}
      <g
        {...createHotspotHandlers('peds-femoral-shaft', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-femoral-shaft'}
        style={boneStyle('peds-femoral-shaft')}
      >
        <path d="M133 386 L153 386 L158 456 L138 456 Z" />
        <path d="M227 386 L207 386 L202 456 L222 456 Z" />
      </g>

      {/* Knee epiphyses (structural) */}
      <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="1.05">
        <path d="M136 458 L160 458 L161 472 L135 472 Z" />
        <path d="M224 458 L200 458 L199 472 L225 472 Z" />
      </g>

      {/* === INTERACTIVE: PEDIATRIC TIBIA / ANKLE (peds-tibia-ankle) === */}
      <g
        {...createHotspotHandlers('peds-tibia-ankle', onSelectFracture, onHoverChange)}
        aria-pressed={selectedId === 'peds-tibia-ankle'}
        style={boneStyle('peds-tibia-ankle')}
      >
        {/* Tibia shaft */}
        <path d="M140 474 L158 474 L156 544 L142 544 Z" />
        <path d="M220 474 L202 474 L204 544 L218 544 Z" />
        {/* Fibula */}
        <path d="M133 482 L138 482 L139 544 L134 544 Z" />
        <path d="M227 482 L222 482 L221 544 L226 544 Z" />
        {/* Distal ankle physis / malleoli */}
        <path d="M135 544 L160 544 L161 558 L134 558 Z" />
        <path d="M225 544 L200 544 L199 558 L226 558 Z" />
      </g>

      {/* Feet */}
      <g pointerEvents="none" fill="var(--bone-fill)" stroke="var(--bone-stroke)" strokeWidth="0.9">
        <path d="M134 560 L160 560 L162 574 C150 577 134 576 130 570 Z" />
        <path d="M226 560 L200 560 L198 574 C210 577 226 576 230 570 Z" />
      </g>

      {/* === HIGHLIGHTED OPEN PHYSES / GROWTH PLATES === */}
      <g pointerEvents="none">
        {physisBand(110, 217, 127, 222, 'ph-r')}
        {physisBand(250, 217, 233, 222, 'ph-l')}
        {physisBand(95, 286, 112, 288, 'dh-r')}
        {physisBand(265, 286, 248, 288, 'dh-l')}
        {physisBand(74, 348, 91, 352, 'dr-r')}
        {physisBand(286, 348, 269, 352, 'dr-l')}
        {physisBand(135, 378, 152, 381, 'pf-r')}
        {physisBand(225, 378, 208, 381, 'pf-l')}
        {physisBand(136, 456, 159, 456, 'df-r')}
        {physisBand(224, 456, 201, 456, 'df-l')}
        {physisBand(138, 474, 159, 474, 'pt-r')}
        {physisBand(222, 474, 201, 474, 'pt-l')}
        {physisBand(135, 545, 160, 545, 'dt-r')}
        {physisBand(225, 545, 200, 545, 'dt-l')}
      </g>

      {/* Elbow subtype quick labels (disambiguates supracondylar vs lateral vs medial) */}
      <g pointerEvents="none" fontSize="7.2" fontWeight="600" fill="var(--text-muted)">
        <text x="64" y="297" textAnchor="end">Lat</text>
        <text x="120" y="297" textAnchor="start">Med</text>
        <text x="296" y="297" textAnchor="start">Lat</text>
        <text x="240" y="297" textAnchor="end">Med</text>
      </g>

      {/* Active / Hover pulse rings */}
      {hotspotRing('peds-clavicle', 150, 198, 10)}
      {hotspotRing('peds-clavicle', 210, 198, 10)}
      {hotspotRing('peds-proximal-humerus', 119, 222, 12)}
      {hotspotRing('peds-proximal-humerus', 241, 222, 12)}
      {hotspotRing('peds-supracondylar', 102, 282, 10)}
      {hotspotRing('peds-supracondylar', 258, 282, 10)}
      {hotspotRing('peds-lateral-condyle', 91, 295, 8)}
      {hotspotRing('peds-lateral-condyle', 269, 295, 8)}
      {hotspotRing('peds-medial-epicondyle', 111, 295, 8)}
      {hotspotRing('peds-medial-epicondyle', 249, 295, 8)}
      {hotspotRing('peds-forearm', 91, 322, 11)}
      {hotspotRing('peds-forearm', 269, 322, 11)}
      {hotspotRing('peds-distal-radius', 82, 346, 10)}
      {hotspotRing('peds-distal-radius', 278, 346, 10)}
      {hotspotRing('peds-femoral-shaft', 146, 422, 14)}
      {hotspotRing('peds-femoral-shaft', 214, 422, 14)}
      {hotspotRing('peds-tibia-ankle', 148, 514, 15)}
      {hotspotRing('peds-tibia-ankle', 212, 514, 15)}
    </svg>
  );
}
