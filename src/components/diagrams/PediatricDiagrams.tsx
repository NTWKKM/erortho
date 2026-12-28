import {
  boneSecondaryStyle,
  boneStyle,
  CALLOUT_BLUE,
  CalloutLabel,
  combineKey,
  type DiagramRenderResult,
  DisplacementArrow,
  FX_AMBER,
  FX_CRIMSON,
  FxLine,
  hasAny,
  PHYSIS_TEAL,
  PhysisBand,
  type SubtypeRenderArgs,
} from './diagramPrimitives';

function renderPhyseal(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const shType = hasAny(key, 'type v', 'sh v', 'crush')
    ? 5
    : hasAny(key, 'type iv', 'sh iv', 'through')
      ? 4
      : hasAny(key, 'type iii', 'sh iii', 'lower')
        ? 3
        : hasAny(key, 'type ii', 'sh ii', 'above')
          ? 2
          : hasAny(key, 'type i', 'sh i', 'slip', 'straight')
            ? 1
            : Math.min(5, Math.max(1, idx + 1));

  const roman = ['', 'I', 'II', 'III', 'IV', 'V'][shType];
  const mnemonic = [
    '',
    'S — Slipped (physis)',
    'A — Above (metaphysis)',
    'L — Lower (epiphysis)',
    'T — Through (meta+epi)',
    'R — Rammed (crush)',
  ][shType];

  const meta = 'M 102 36 L 178 36 L 178 96 L 102 96 Z';
  const epi = 'M 100 108 L 180 108 C 182 128, 166 138, 140 138 C 114 138, 98 128, 100 108 Z';

  return {
    viewLabel: 'AP',
    badgeLabel: `SH ${roman}`,
    showPhysis: true,
    showDisplacement: shType === 1 || shType === 2 || shType === 3 || shType === 4,
    content: (
      <g>
        <path d={meta} {...boneStyle} />
        <g transform={shType === 1 ? 'translate(8, 0)' : undefined}>
          <path d={epi} {...boneStyle} />
        </g>
        <PhysisBand d="M 98 102 L 182 102" />

        {shType === 1 && (
          <>
            <FxLine d="M 96 102 L 184 102" />
            <DisplacementArrow x1={140} y1={146} x2={164} y2={146} idPrefix={idPrefix} />
          </>
        )}
        {shType === 2 && (
          <>
            <FxLine d="M 96 102 L 154 102 L 176 74" />
            <CalloutLabel x={222} y={76} text="Thurston-" color={FX_CRIMSON} size={7} bold />
            <CalloutLabel x={222} y={86} text="Holland" color={FX_CRIMSON} size={7} bold />
          </>
        )}
        {shType === 3 && (
          <>
            <FxLine d="M 96 102 L 142 102 L 142 138" />
            <CalloutLabel x={224} y={128} text="Intra-articular" color={FX_CRIMSON} size={7.2} bold />
          </>
        )}
        {shType === 4 && (
          <>
            <FxLine d="M 162 66 L 142 102 L 138 140" />
            <CalloutLabel x={224} y={102} text="Crosses physis" color={FX_CRIMSON} size={7.2} bold />
          </>
        )}
        {shType === 5 && (
          <>
            <rect x="102" y="96" width="76" height="12" fill={`url(#${idPrefix}-hatch)`} />
            <DisplacementArrow x1={122} y1={64} x2={122} y2={92} idPrefix={idPrefix} />
            <DisplacementArrow x1={158} y1={64} x2={158} y2={92} idPrefix={idPrefix} />
            <CalloutLabel x={224} y={102} text="Growth arrest!" color={FX_CRIMSON} size={7.2} bold />
          </>
        )}

        <CalloutLabel x={140} y={160} text={mnemonic} color={PHYSIS_TEAL} size={8} bold />
      </g>
    ),
  };
}

function renderPedsClavicle(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const isDisplaced = hasAny(key, 'displaced', 'complete') || args.subtypeIndex === 1;
  return {
    viewLabel: 'AP',
    badgeLabel: isDisplaced ? 'DISPLACED' : 'GREENSTICK',
    showPhysis: true,
    showDisplacement: isDisplaced,
    content: (
      <g>
        {isDisplaced ? (
          <>
            <g transform="translate(6, -8) rotate(-4 95 86)">
              <path d="M 48 88 C 82 76, 114 73, 140 76 L 136 93 C 110 90, 82 93, 52 104 Z" {...boneStyle} />
            </g>
            <g transform="translate(-6, 8) rotate(5 184 96)">
              <path d="M 134 78 C 166 76, 198 80, 224 88 L 220 104 C 194 96, 166 93, 134 95 Z" {...boneStyle} />
            </g>
            <FxLine d="M 140 66 L 136 82 L 146 96 L 134 108" />
          </>
        ) : (
          <>
            <path d="M 46 94 C 82 78, 128 60, 146 72 C 164 84, 194 82, 226 90 L 222 106 C 190 98, 158 100, 142 88 C 126 76, 84 94, 52 110 Z" {...boneStyle} />
            <FxLine d="M 138 64 L 142 78" color={FX_AMBER} />
          </>
        )}
        <PhysisBand d="M 52 86 L 56 108" strokeWidth={3.6} />
        <CalloutLabel x={140} y={142} text="High remodeling potential" color={PHYSIS_TEAL} size={7.4} bold />
      </g>
    ),
  };
}

function renderPedsProxHumerus(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const isDisplaced = hasAny(key, 'displaced', 'ii', 'angulat') || args.subtypeIndex >= 1;
  return {
    viewLabel: 'AP',
    badgeLabel: isDisplaced ? 'SH II DISPL.' : 'SH I / NONDISPL.',
    showPhysis: true,
    showDisplacement: isDisplaced,
    content: (
      <g>
        <path d="M 114 48 C 142 36, 168 52, 166 76 L 114 76 C 108 64, 108 54, 114 48 Z" {...boneStyle} />
        <PhysisBand d="M 112 80 L 168 80" />
        <g transform={isDisplaced ? 'translate(8, 2) rotate(12 140 120)' : undefined}>
          <path d="M 116 86 L 162 86 L 158 164 L 120 164 Z" {...boneStyle} />
        </g>
        <FxLine d={isDisplaced ? 'M 112 80 L 152 80 L 168 102' : 'M 112 80 L 168 80'} color={isDisplaced ? FX_CRIMSON : FX_AMBER} dashed={!isDisplaced} />
        {isDisplaced && <DisplacementArrow x1={164} y1={132} x2={190} y2={122} idPrefix={idPrefix} />}
        <CalloutLabel x={218} y={76} text="80% growth" color={PHYSIS_TEAL} size={7.2} bold />
        <CalloutLabel x={218} y={88} text="from prox." color={PHYSIS_TEAL} size={7} />
      </g>
    ),
  };
}

function renderSupracondylar(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isIV = hasAny(key, 'gartland iv', 'type iv', 'multi') || idx === 3;
  const isIII = hasAny(key, 'gartland iii', 'type iii', 'complete') || idx === 2;
  const isII = hasAny(key, 'gartland ii', 'type ii', 'hinged') || idx === 1;

  const isDisplaced = isII || isIII || isIV;

  return {
    viewLabel: 'LAT',
    badgeLabel: isIV ? 'GARTLAND IV' : isIII ? 'GARTLAND III' : isII ? 'GARTLAND II' : 'GARTLAND I',
    showPhysis: true,
    showDisplacement: isDisplaced,
    content: (
      <g>
        {/* Anterior Humeral Line */}
        <line x1="122" y1="24" x2="122" y2="160" stroke={CALLOUT_BLUE} strokeWidth={1.3} strokeDasharray="3 2" />
        <CalloutLabel x={74} y={38} text="Ant. humeral" color={CALLOUT_BLUE} size={7} />
        <CalloutLabel x={74} y={48} text="line (AHL)" color={CALLOUT_BLUE} size={7} />

        {/* Proximal humeral shaft */}
        <path d="M 122 28 L 154 28 L 154 104 L 122 104 Z" {...boneStyle} />

        {/* Distal fragment / capitellum */}
        <g
          transform={
            isIII || isIV
              ? 'translate(28, -4) rotate(-28 138 118)'
              : isII
                ? 'translate(14, 0) rotate(-18 148 104)'
                : undefined
          }
        >
          <path d="M 118 106 L 156 106 C 164 128, 146 146, 126 140 C 110 134, 108 118, 118 106 Z" {...boneStyle} />
          <PhysisBand d="M 116 122 L 156 122" strokeWidth={3.6} />
        </g>

        <FxLine
          d={isII ? 'M 118 105 L 152 105' : 'M 116 105 L 160 105'}
          color={isDisplaced ? FX_CRIMSON : FX_AMBER}
          dashed={!isDisplaced}
        />

        {isDisplaced && (
          <DisplacementArrow x1={148} y1={134} x2={176} y2={122} idPrefix={idPrefix} />
        )}

        <CalloutLabel
          x={220}
          y={76}
          text={isIV ? 'AIN / Brachial!' : isIII ? 'No cortical' : isII ? 'Post. cortex' : 'AHL mid-3rd'}
          color={isIII || isIV ? FX_CRIMSON : isII ? FX_AMBER : CALLOUT_BLUE}
          bold
        />
        <CalloutLabel
          x={220}
          y={88}
          text={isIV ? 'Unstable flex/ext' : isIII ? 'contact' : isII ? 'intact' : 'Sail sign +'}
          size={7}
        />
      </g>
    ),
  };
}

function renderLateralCondyle(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const isRotated = hasAny(key, 'jakob iii', 'type iii', 'rotated') || args.subtypeIndex >= 2;
  const isDisplaced = hasAny(key, 'jakob ii', 'type ii', 'displaced', 'hinge') || args.subtypeIndex === 1;
  return {
    viewLabel: 'AP',
    badgeLabel: isRotated ? 'JAKOB III' : isDisplaced ? 'JAKOB II' : 'JAKOB I',
    showPhysis: true,
    showDisplacement: isDisplaced || isRotated,
    content: (
      <g>
        <path d="M 122 28 L 158 28 L 158 88 C 176 108, 186 122, 184 140 L 138 140 L 122 100 Z" {...boneStyle} />
        <PhysisBand d="M 120 124 L 182 124" strokeWidth={3.6} />
        <g
          transform={
            isRotated
              ? 'translate(-14, 6) rotate(-42 110 116)'
              : isDisplaced
                ? 'translate(-8, 2) rotate(-14 110 116)'
                : undefined
          }
        >
          <path d="M 96 104 L 126 100 L 132 138 L 100 138 Z" {...boneStyle} />
        </g>
        <FxLine d="M 118 86 L 132 122 L 138 144" color={isRotated || isDisplaced ? FX_CRIMSON : FX_AMBER} />
        {(isRotated || isDisplaced) && (
          <DisplacementArrow x1={96} y1={116} x2={72} y2={116} idPrefix={idPrefix} />
        )}
        <CalloutLabel x={218} y={108} text="SH IV equivalent" color={PHYSIS_TEAL} size={7.2} bold />
        <CalloutLabel x={140} y={160} text="High nonunion / fish-tail risk" color={FX_CRIMSON} size={7.2} />
      </g>
    ),
  };
}

function renderMedialEpicondyle(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const isEntrapped = hasAny(key, 'entrapped', 'joint', 'incarcerated') || args.subtypeIndex >= 2;
  const isDisplaced = hasAny(key, 'displaced', 'avuls') || args.subtypeIndex === 1;
  return {
    viewLabel: 'AP',
    badgeLabel: isEntrapped ? 'ENTRAPPED' : isDisplaced ? 'DISPLACED' : 'MIN. DISPL.',
    showPhysis: true,
    showDisplacement: isDisplaced || isEntrapped,
    content: (
      <g>
        <path d="M 118 28 L 154 28 L 154 88 C 168 104, 174 120, 172 134 L 104 134 C 98 118, 104 102, 118 88 Z" {...boneStyle} />
        <PhysisBand d="M 104 120 L 170 120" strokeWidth={3.6} />
        <g
          transform={
            isEntrapped
              ? 'translate(-12, 34)'
              : isDisplaced
                ? 'translate(10, 14)'
                : undefined
          }
        >
          <circle cx="176" cy="112" r="9" {...boneStyle} />
        </g>
        <FxLine d="M 164 104 L 174 122" dashed={!isDisplaced && !isEntrapped} color={isDisplaced || isEntrapped ? FX_CRIMSON : FX_AMBER} />
        {isEntrapped && (
          <DisplacementArrow x1={174} y1={118} x2={166} y2={140} idPrefix={idPrefix} />
        )}
        <CalloutLabel
          x={222}
          y={114}
          text={isEntrapped ? 'Inside joint!' : isDisplaced ? '>5 mm gap' : 'Ulnar n. check'}
          color={isEntrapped ? FX_CRIMSON : isDisplaced ? FX_AMBER : CALLOUT_BLUE}
          bold
        />
      </g>
    ),
  };
}

function renderPedsForearm(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const isComplete = hasAny(key, 'complete', 'displaced', 'bayonet') || args.subtypeIndex >= 2;
  const isBowing = hasAny(key, 'plastic', 'bowing') || args.subtypeIndex === 0;
  return {
    viewLabel: 'AP',
    badgeLabel: isComplete ? 'COMPLETE' : isBowing ? 'PLASTIC BOW' : 'GREENSTICK',
    showPhysis: true,
    showDisplacement: isComplete,
    content: (
      <g>
        <PhysisBand d="M 222 68 L 222 92" strokeWidth={3.4} />
        <PhysisBand d="M 222 108 L 222 132" strokeWidth={3.4} />
        {isComplete ? (
          <>
            <path d="M 46 72 L 136 72 L 136 90 L 46 90 Z" {...boneStyle} />
            <g transform="translate(-8, -8)">
              <path d="M 140 72 L 232 72 L 232 90 L 140 90 Z" {...boneStyle} />
            </g>
            <path d="M 46 110 L 146 110 L 146 128 L 46 128 Z" {...boneStyle} />
            <g transform="translate(-6, 8)">
              <path d="M 150 110 L 232 110 L 232 128 L 150 128 Z" {...boneStyle} />
            </g>
            <FxLine d="M 136 60 L 138 92" />
            <FxLine d="M 146 102 L 148 134" />
          </>
        ) : isBowing ? (
          <>
            <path d="M 46 78 C 96 58, 178 58, 232 78 L 232 94 C 178 76, 96 76, 46 94 Z" {...boneStyle} />
            <path d="M 46 114 C 96 98, 178 98, 232 114 L 232 130 C 178 114, 96 114, 46 130 Z" {...boneStyle} />
            <CalloutLabel x={140} y={152} text="No discrete cortex break" color={FX_AMBER} size={7.4} bold />
          </>
        ) : (
          <>
            <path d="M 46 76 C 102 68, 134 62, 146 66 C 164 72, 194 74, 232 76 L 232 92 C 190 90, 162 88, 146 82 C 132 78, 100 86, 46 92 Z" {...boneStyle} />
            <path d="M 46 112 L 232 112 L 232 128 L 46 128 Z" {...boneSecondaryStyle} />
            <FxLine d="M 140 62 L 142 76" color={FX_AMBER} />
            <CalloutLabel x={140} y={152} text="Tension cortex broken, comp. intact" color={FX_AMBER} size={7.2} bold />
          </>
        )}
      </g>
    ),
  };
}

function renderPedsDistalRadius(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isSH2 = hasAny(key, 'salter', 'sh ii', 'physeal') || idx === 2;
  const isGreen = hasAny(key, 'greenstick') || idx === 1;
  return {
    viewLabel: 'AP',
    badgeLabel: isSH2 ? 'SH II' : isGreen ? 'GREENSTICK' : 'TORUS / BUCKLE',
    showPhysis: true,
    showDisplacement: isSH2,
    content: (
      <g>
        {isSH2 ? (
          <>
            <path d="M 110 160 L 110 92 L 166 92 L 166 160 Z" {...boneStyle} />
            <g transform="translate(8, -2)">
              <path d="M 108 64 L 168 64 L 168 84 L 108 84 Z" {...boneStyle} />
            </g>
            <PhysisBand d="M 106 88 L 172 88" />
            <FxLine d="M 104 88 L 146 88 L 168 110" />
          </>
        ) : isGreen ? (
          <>
            <path d="M 110 160 L 110 88 L 164 88 L 164 160 Z" {...boneStyle} />
            <path d="M 108 62 L 166 62 L 166 80 L 108 80 Z" {...boneStyle} />
            <PhysisBand d="M 106 84 L 170 84" />
            <FxLine d="M 104 114 L 138 112" color={FX_AMBER} />
          </>
        ) : (
          <>
            {/* Classic buckle bulge on both cortices */}
            <path d="M 112 160 L 112 122 C 102 116, 102 108, 112 102 L 112 88 L 164 88 L 164 102 C 174 108, 174 116, 164 122 L 164 160 Z" {...boneStyle} />
            <path d="M 110 62 L 166 62 L 166 80 L 110 80 Z" {...boneStyle} />
            <PhysisBand d="M 106 84 L 170 84" />
            <FxLine d="M 106 112 L 170 112" color={FX_AMBER} dashed />
            <CalloutLabel x={220} y={112} text="Stable cortex" color={PHYSIS_TEAL} size={7.2} bold />
          </>
        )}
      </g>
    ),
  };
}

function renderPedsFemoralShaft(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const isSpiral = hasAny(key, 'spiral', 'toddler') || args.subtypeIndex === 0;
  return {
    viewLabel: 'AP',
    badgeLabel: isSpiral ? 'SPIRAL' : 'TRANSVERSE',
    showPhysis: true,
    showDisplacement: true,
    content: (
      <g>
        <PhysisBand d="M 114 38 L 154 38" strokeWidth={3.4} />
        <path d="M 118 42 L 150 42 L 150 86 L 118 106 Z" {...boneStyle} />
        <g transform="translate(8, 2)">
          <path d="M 150 86 L 150 154 L 118 154 L 118 106 Z" {...boneStyle} />
        </g>
        <PhysisBand d="M 118 158 L 158 158" strokeWidth={3.4} />
        <FxLine d={isSpiral ? 'M 152 80 L 134 96 L 116 112' : 'M 114 96 L 158 96'} />
        <DisplacementArrow x1={92} y1={116} x2={92} y2={82} idPrefix={idPrefix} />
        <CalloutLabel x={222} y={96} text="NAT screen <1y" color={FX_AMBER} size={7.2} bold />
      </g>
    ),
  };
}

function renderPedsTibiaAnkle(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isTriplane = hasAny(key, 'triplane', 'sh iv') || idx === 2;
  const isTillaux = hasAny(key, 'tillaux', 'sh iii') || idx === 1;
  const isToddler = hasAny(key, 'toddler') || idx === 0;
  const isSH2 = !isToddler && !isTriplane && !isTillaux;

  if (isToddler) {
    return {
      viewLabel: 'AP',
      badgeLabel: "TODDLER'S FX",
      showPhysis: true,
      content: (
        <g>
          <path d="M 114 32 L 148 32 L 148 140 L 114 140 Z" {...boneStyle} />
          <PhysisBand d="M 110 144 L 152 144" />
          <path d="M 112 148 L 150 148 L 150 164 L 112 164 Z" {...boneStyle} />
          <FxLine d="M 114 78 L 146 118" color={FX_AMBER} dashed />
          <CalloutLabel x={218} y={98} text="Hairline spiral" color={FX_AMBER} bold />
          <CalloutLabel x={218} y={110} text="Fibula intact" size={7} />
        </g>
      ),
    };
  }

  return {
    viewLabel: 'AP',
    badgeLabel: isTriplane ? 'TRIPLANE (SH IV)' : isSH2 ? 'DISTAL TIBIA SH II' : 'TILLAUX (SH III)',
    showPhysis: true,
    showDisplacement: true,
    content: (
      <g>
        <path d="M 112 36 L 166 36 L 166 116 L 112 116 Z" {...boneStyle} />
        <PhysisBand d="M 108 120 L 170 120" />
        <path d="M 110 124 L 168 124 L 168 146 L 110 146 Z" {...boneStyle} />
        {isTriplane ? (
          <>
            <FxLine d="M 136 86 L 136 120 L 110 120" />
            <FxLine d="M 136 120 L 136 148" />
            <CalloutLabel x={222} y={108} text="CT needed" color={CALLOUT_BLUE} bold />
          </>
        ) : isSH2 ? (
          <>
            <FxLine d="M 108 120 L 148 120 L 168 94" />
            <CalloutLabel x={222} y={104} text="Thurston-Holland" color={FX_CRIMSON} size={7} bold />
          </>
        ) : (
          <>
            <FxLine d="M 108 120 L 136 120 L 136 148" />
            <CalloutLabel x={222} y={120} text="Anterolateral" color={FX_CRIMSON} size={7.2} bold />
            <CalloutLabel x={222} y={132} text="AITFL avulsion" size={6.8} />
          </>
        )}
      </g>
    ),
  };
}

export function renderPediatricDiagram(
  args: SubtypeRenderArgs,
  idPrefix: string
): DiagramRenderResult | null {
  switch (args.fractureId) {
    case 'peds-physeal':
      return renderPhyseal(args, idPrefix);
    case 'peds-clavicle':
      return renderPedsClavicle(args, idPrefix);
    case 'peds-proximal-humerus':
      return renderPedsProxHumerus(args, idPrefix);
    case 'peds-supracondylar':
      return renderSupracondylar(args, idPrefix);
    case 'peds-lateral-condyle':
      return renderLateralCondyle(args, idPrefix);
    case 'peds-medial-epicondyle':
      return renderMedialEpicondyle(args, idPrefix);
    case 'peds-forearm':
      return renderPedsForearm(args, idPrefix);
    case 'peds-distal-radius':
      return renderPedsDistalRadius(args, idPrefix);
    case 'peds-femoral-shaft':
      return renderPedsFemoralShaft(args, idPrefix);
    case 'peds-tibia-ankle':
      return renderPedsTibiaAnkle(args, idPrefix);
    default:
      return null;
  }
}
