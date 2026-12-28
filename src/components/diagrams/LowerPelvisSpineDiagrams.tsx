import {
  AngleArc,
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
  type SubtypeRenderArgs,
} from './diagramPrimitives';

function renderSpine(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isDisloc = hasAny(key, 'dislocation', 'translation', 'shear') || idx === 3;
  const isChance = hasAny(key, 'chance', 'flexion-distraction', 'seatbelt') || idx === 2;
  const isBurst = hasAny(key, 'burst', 'retropuls') || idx === 1;

  if (isDisloc) {
    return {
      viewLabel: 'LAT',
      badgeLabel: 'FX-DISLOCATION',
      showDisplacement: true,
      content: (
        <g>
          {/* Spinal canal line */}
          <line x1="158" y1="30" x2="158" y2="168" stroke={CALLOUT_BLUE} strokeWidth={1.2} strokeDasharray="3 2" opacity={0.6} />
          {/* Superior vertebra translated anteriorly */}
          <g transform="translate(-20, -4)">
            <rect x="108" y="42" width="46" height="32" rx="4" {...boneStyle} />
            <path d="M 154 50 L 182 54 L 182 68 L 154 66 Z" {...boneSecondaryStyle} />
          </g>
          {/* Inferior vertebra */}
          <rect x="108" y="106" width="46" height="32" rx="4" {...boneStyle} />
          <path d="M 154 114 L 182 118 L 182 132 L 154 130 Z" {...boneSecondaryStyle} />
          <FxLine d="M 90 92 L 176 86" />
          <DisplacementArrow x1={128} y1={86} x2={96} y2={86} idPrefix={idPrefix} />
          <CalloutLabel x={218} y={64} text="All 3 columns" color={FX_CRIMSON} bold />
          <CalloutLabel x={216} y={96} text="Unstable!" color={FX_CRIMSON} bold />
          <CalloutLabel x={66} y={120} text="Ant." size={7} />
        </g>
      ),
    };
  }

  if (isChance) {
    return {
      viewLabel: 'LAT',
      badgeLabel: 'CHANCE',
      showDisplacement: true,
      content: (
        <g>
          <rect x="108" y="34" width="46" height="28" rx="4" {...boneSecondaryStyle} />
          <rect x="108" y="128" width="46" height="28" rx="4" {...boneSecondaryStyle} />
          {/* Middle vertebra split horizontally */}
          <path d="M 108 72 L 154 72 L 154 88 L 108 88 Z" {...boneStyle} />
          <path d="M 154 76 L 186 78 L 186 88 L 154 88 Z" {...boneStyle} />
          <g transform="translate(0, 6)">
            <path d="M 108 92 L 154 92 L 154 108 L 108 108 Z" {...boneStyle} />
            <path d="M 154 92 L 186 92 L 186 102 L 154 104 Z" {...boneStyle} />
          </g>
          <FxLine d="M 102 92 L 192 92" />
          <DisplacementArrow x1={200} y1={72} x2={200} y2={112} idPrefix={idPrefix} doubleEnded />
          <CalloutLabel x={232} y={92} text="Distraction" color={FX_CRIMSON} size={7.2} bold />
          <CalloutLabel x={66} y={92} text="Seatbelt" size={7.2} />
        </g>
      ),
    };
  }

  if (isBurst) {
    return {
      viewLabel: 'LAT',
      badgeLabel: 'BURST',
      showDisplacement: true,
      content: (
        <g>
          <rect x="108" y="32" width="46" height="30" rx="4" {...boneSecondaryStyle} />
          <rect x="108" y="126" width="46" height="30" rx="4" {...boneSecondaryStyle} />
          {/* Canal */}
          <line x1="158" y1="28" x2="158" y2="164" stroke={CALLOUT_BLUE} strokeWidth={1.2} strokeDasharray="3 2" opacity={0.65} />
          {/* Shattered body with retropulsed posterior fragment */}
          <path d="M 106 76 L 150 74 L 152 114 L 106 112 Z" {...boneStyle} />
          <g transform="translate(11, 2)">
            <path d="M 148 76 L 164 82 L 164 108 L 148 112 Z" {...boneStyle} />
          </g>
          <FxLine d="M 122 72 L 128 94 L 120 116" />
          <FxLine d="M 146 74 L 148 114" />
          <DisplacementArrow x1={164} y1={94} x2={186} y2={94} idPrefix={idPrefix} />
          <CalloutLabel x={222} y={94} text="Retropulsion" color={FX_CRIMSON} size={7.2} bold />
          <CalloutLabel x={66} y={94} text="Middle col." color={FX_AMBER} size={7.2} />
        </g>
      ),
    };
  }

  // Compression fracture (anterior wedge)
  return {
    viewLabel: 'LAT',
    badgeLabel: 'COMPRESSION',
    content: (
      <g>
        <rect x="108" y="32" width="46" height="30" rx="4" {...boneSecondaryStyle} />
        <rect x="108" y="124" width="46" height="30" rx="4" {...boneSecondaryStyle} />
        {/* Anteriorly wedged body */}
        <path d="M 108 82 L 154 72 L 154 114 L 108 106 Z" {...boneStyle} />
        <path d="M 154 80 L 182 84 L 182 98 L 154 100 Z" {...boneSecondaryStyle} />
        <FxLine d="M 104 88 L 128 84 L 148 92" color={FX_AMBER} dashed />
        <DisplacementArrow x1={88} y1={72} x2={88} y2={112} idPrefix={idPrefix} color="amber" doubleEnded />
        <CalloutLabel x={54} y={92} text="Ant. wedge" color={FX_AMBER} bold />
        <CalloutLabel x={216} y={92} text="Post. intact" color={CALLOUT_BLUE} size={7.2} />
      </g>
    ),
  };
}

function renderPelvicRing(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isVS = hasAny(key, 'vertical shear', 'vs') || idx === 2;
  const isLC = hasAny(key, 'lateral compression', 'lc') || idx === 1;

  const leftWing =
    'M 64 56 C 48 68, 44 100, 62 126 C 72 140, 100 144, 130 140 L 130 124 C 102 126, 86 118, 86 102 C 86 86, 104 72, 128 68 L 128 52 C 104 48, 78 46, 64 56 Z';
  const rightWing =
    'M 216 56 C 232 68, 236 100, 218 126 C 208 140, 180 144, 150 140 L 150 124 C 178 126, 194 118, 194 102 C 194 86, 176 72, 152 68 L 152 52 C 176 48, 202 46, 216 56 Z';

  if (isVS) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'VERTICAL SHEAR',
      showDisplacement: true,
      content: (
        <g>
          <path d={leftWing} {...boneStyle} />
          {/* Right hemipelvis sheared superiorly */}
          <g transform="translate(4, -18)">
            <path d={rightWing} {...boneStyle} />
          </g>
          <FxLine d="M 150 42 L 152 72" />
          <FxLine d="M 140 120 L 140 146" />
          <DisplacementArrow x1={236} y1={116} x2={236} y2={62} idPrefix={idPrefix} />
          <CalloutLabel x={236} y={48} text="SI shear" color={FX_CRIMSON} size={7.2} bold />
          <CalloutLabel x={140} y={164} text="Unstable posterior + anterior" color={FX_CRIMSON} size={7.2} />
        </g>
      ),
    };
  }

  if (isLC) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'LC PATTERN',
      showDisplacement: true,
      content: (
        <g>
          <g transform="translate(8, 0)">
            <path d={leftWing} {...boneStyle} />
          </g>
          <path d={rightWing} {...boneStyle} />
          <FxLine d="M 122 52 L 120 74" />
          <FxLine d="M 102 122 L 106 144" />
          <DisplacementArrow x1={28} y1={96} x2={56} y2={96} idPrefix={idPrefix} />
          <CalloutLabel x={140} y={162} text="Internal rotation / sacral crush" color={FX_CRIMSON} size={7.2} bold />
        </g>
      ),
    };
  }

  // APC Open-book
  return {
    viewLabel: 'AP',
    badgeLabel: 'APC OPEN-BOOK',
    showDisplacement: true,
    content: (
      <g>
        <g transform="translate(-8, 0)">
          <path d={leftWing} {...boneStyle} />
        </g>
        <g transform="translate(8, 0)">
          <path d={rightWing} {...boneStyle} />
        </g>
        <FxLine d="M 140 122 L 140 146" />
        <DisplacementArrow x1={122} y1={134} x2={158} y2={134} idPrefix={idPrefix} doubleEnded />
        <CalloutLabel x={140} y={158} text="Diastasis > 2.5 cm" color={FX_CRIMSON} bold />
        <CalloutLabel x={140} y={38} text="Binder @ greater trochanters" color={CALLOUT_BLUE} size={7.2} />
      </g>
    ),
  };
}

function renderAcetabulum(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isBothCol = hasAny(key, 'both', 't-type', 'associated') || idx === 2;
  const isTrans = hasAny(key, 'transverse', 'anterior') || idx === 1;

  return {
    viewLabel: 'OBLIQUE',
    badgeLabel: isBothCol ? 'BOTH COLUMN' : isTrans ? 'TRANSVERSE' : 'POST. WALL',
    showDisplacement: true,
    content: (
      <g>
        {/* Pelvis acetabular cup */}
        <path
          d="M 88 38 C 122 36, 178 44, 198 76 C 176 74, 152 78, 146 100 C 140 120, 154 140, 174 142 L 170 162 L 92 152 L 80 100 Z"
          {...boneStyle}
        />
        {/* Femoral head */}
        <circle cx="176" cy="108" r="26" {...boneSecondaryStyle} />
        {isBothCol ? (
          <>
            <FxLine d="M 110 38 L 128 84 L 146 102" />
            <FxLine d="M 128 84 L 106 154" />
            <FxLine d="M 146 102 L 176 142" />
            <CalloutLabel x={58} y={96} text="Floating dome" color={FX_CRIMSON} size={7.2} bold />
          </>
        ) : isTrans ? (
          <>
            <FxLine d="M 82 104 L 118 98 L 152 104" />
            <CalloutLabel x={52} y={84} text="Transverse" color={FX_CRIMSON} bold />
          </>
        ) : (
          <>
            <FxLine d="M 144 74 L 138 100 L 146 130" />
            <CalloutLabel x={228} y={76} text="Post. wall rim" color={FX_CRIMSON} size={7.2} bold />
            <CalloutLabel x={228} y={142} text="Sciatic n. risk" color={FX_AMBER} size={7} />
          </>
        )}
      </g>
    ),
  };
}

function renderFemoralNeck(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isIV = hasAny(key, 'garden iv', 'type iv', 'completely displaced') || idx === 3;
  const isIII = hasAny(key, 'garden iii', 'type iii', 'partial') || idx === 2;
  const isII = hasAny(key, 'garden ii', 'type ii', 'nondisplaced') || idx === 1;

  const shaft =
    'M 134 94 L 164 62 L 176 74 L 176 164 L 134 164 L 134 114 C 122 108, 122 98, 134 94 Z';

  return {
    viewLabel: 'AP',
    badgeLabel: isIV ? 'GARDEN IV' : isIII ? 'GARDEN III' : isII ? 'GARDEN II' : 'GARDEN I',
    showDisplacement: isIII || isIV,
    content: (
      <g>
        {/* Acetabular dome hint */}
        <path d="M 76 58 C 94 34, 132 34, 146 58" fill="none" stroke="var(--bone-stroke)" strokeWidth={1.6} opacity={0.45} />
        <path d={shaft} {...boneStyle} />
        <g
          transform={
            isIV
              ? 'translate(-12, -14) rotate(8 112 74)'
              : isIII
                ? 'translate(-6, 4) rotate(-18 112 74)'
                : isII
                  ? undefined
                  : 'translate(2, -3) rotate(12 112 74)'
          }
        >
          <circle cx="110" cy="70" r="24" {...boneStyle} />
          {(isIII || isIV) && (
            <circle cx="110" cy="70" r="21" fill={`url(#${idPrefix}-avn)`} opacity={0.55} />
          )}
        </g>
        <FxLine
          d="M 122 52 L 136 96"
          dashed={!isIII && !isIV}
          color={isIII || isIV ? FX_CRIMSON : FX_AMBER}
        />
        {isIV && <DisplacementArrow x1={154} y1={132} x2={154} y2={106} idPrefix={idPrefix} />}
        <CalloutLabel
          x={222}
          y={76}
          text={
            isIV
              ? 'High AVN'
              : isIII
                ? 'Varus angul.'
                : isII
                  ? 'Complete, aligned'
                  : 'Valgus impacted'
          }
          color={isIII || isIV ? FX_CRIMSON : FX_AMBER}
          bold
        />
        <CalloutLabel
          x={222}
          y={90}
          text={isIV ? 'Arthroplasty?' : isIII ? 'Displaced' : 'Incomplete/stable'}
          size={7}
        />
      </g>
    ),
  };
}

function renderIntertrochanteric(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isReverse = hasAny(key, 'reverse', 'subtrochanteric', 'obliquity') || idx === 2;
  const isUnstable = hasAny(key, 'unstable', 'comminuted', 'lesser') || idx === 1;

  return {
    viewLabel: 'AP',
    badgeLabel: isReverse ? 'REV. OBLIQ.' : isUnstable ? 'UNSTABLE' : 'STABLE 2-PT',
    showDisplacement: isReverse || isUnstable,
    content: (
      <g>
        <path
          d="M 96 72 C 92 48, 126 42, 134 64 L 154 76 L 166 64 L 180 76 L 180 164 L 136 164 L 136 112 L 114 96 C 98 92, 96 80, 96 72 Z"
          {...boneStyle}
        />
        {isReverse ? (
          <>
            <FxLine d="M 128 110 L 162 124 L 188 134" />
            <CalloutLabel x={224} y={120} text="CM nail!" color={FX_CRIMSON} bold />
          </>
        ) : isUnstable ? (
          <>
            <FxLine d="M 176 68 L 154 96 L 132 122" />
            <FxLine d="M 134 102 L 150 118 L 134 134" />
            <CalloutLabel x={224} y={96} text="Posteromedial" color={FX_CRIMSON} size={7.2} bold />
            <CalloutLabel x={224} y={108} text="comminution" color={FX_CRIMSON} size={7} />
          </>
        ) : (
          <>
            <FxLine d="M 176 66 L 154 94 L 134 118" />
            <CalloutLabel x={224} y={94} text="Intact med." color={CALLOUT_BLUE} size={7.2} bold />
            <CalloutLabel x={224} y={106} text="cortex" color={CALLOUT_BLUE} size={7} />
          </>
        )}
      </g>
    ),
  };
}

function renderFemoralShaft(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isComminuted = hasAny(key, 'comminuted', 'winquist iii', 'winquist iv', 'segmental') || idx >= 2;
  const isButterfly = hasAny(key, 'butterfly', 'wedge') || idx === 1;

  return {
    viewLabel: 'AP',
    badgeLabel: isComminuted ? 'WINQUIST III/IV' : isButterfly ? 'BUTTERFLY' : 'SIMPLE',
    showDisplacement: true,
    content: (
      <g>
        <path d="M 118 28 L 154 28 L 152 84 L 118 86 Z" {...boneStyle} />
        <g transform="translate(8, 6)">
          <path d="M 118 100 L 152 98 L 156 164 L 118 164 Z" {...boneStyle} />
        </g>
        {isComminuted ? (
          <>
            <path d="M 122 86 L 146 82 L 154 102 L 128 106 Z" {...boneStyle} />
            <path d="M 152 84 L 174 96 L 160 112 Z" {...boneStyle} />
            <FxLine d="M 114 86 L 158 80" />
            <FxLine d="M 118 106 L 168 100" />
          </>
        ) : isButterfly ? (
          <>
            <path d="M 150 82 L 172 96 L 152 108 Z" {...boneStyle} />
            <FxLine d="M 116 92 L 154 84" />
            <FxLine d="M 118 100 L 158 106" />
          </>
        ) : (
          <FxLine d="M 114 92 L 158 90" />
        )}
        <DisplacementArrow x1={96} y1={118} x2={96} y2={76} idPrefix={idPrefix} />
        <CalloutLabel x={64} y={96} text="Shortening" color={FX_CRIMSON} size={7.2} bold />
        <CalloutLabel x={218} y={96} text="Blood loss!" color={FX_AMBER} size={7.2} bold />
      </g>
    ),
  };
}

function renderTibialPlateau(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isVI = hasAny(key, 'vi', 'dissociation') || idx === 5;
  const isV = hasAny(key, 'schatzker v', 'bicondylar') || idx === 4;
  const isIV = hasAny(key, 'schatzker iv', 'medial') || idx === 3;
  const isIII = hasAny(key, 'schatzker iii', 'pure depress') || idx === 2;
  const isII = hasAny(key, 'schatzker ii', 'split-depress', 'split depress') || idx === 1;

  const tibiaOutline =
    'M 86 68 L 194 68 C 194 90, 178 104, 166 114 L 166 164 L 114 164 L 114 114 C 102 104, 86 90, 86 68 Z';

  return {
    viewLabel: 'AP',
    badgeLabel: isVI
      ? 'SCHATZKER VI'
      : isV
        ? 'SCHATZKER V'
        : isIV
          ? 'SCHATZKER IV'
          : isIII
            ? 'SCHATZKER III'
            : isII
              ? 'SCHATZKER II'
              : 'SCHATZKER I',
    showDisplacement: true,
    content: (
      <g>
        <path d={tibiaOutline} {...boneStyle} />
        {/* Fibular head hint */}
        <path d="M 76 102 L 96 106 L 96 164 L 78 164 Z" {...boneSecondaryStyle} />
        {isVI ? (
          <>
            <FxLine d="M 116 68 L 106 112" />
            <FxLine d="M 164 68 L 172 112" />
            <FxLine d="M 104 128 L 176 124" />
            <CalloutLabel x={222} y={126} text="Shaft split" color={FX_CRIMSON} size={7.2} bold />
          </>
        ) : isV ? (
          <>
            <FxLine d="M 118 68 L 96 104" />
            <FxLine d="M 162 68 L 182 104" />
            <CalloutLabel x={222} y={96} text="Bicondylar" color={FX_CRIMSON} size={7.2} bold />
          </>
        ) : isIV ? (
          <>
            <FxLine d="M 152 68 L 162 96 L 178 118" />
            <CalloutLabel x={222} y={96} text="High energy" color={FX_CRIMSON} size={7.2} bold />
          </>
        ) : isIII ? (
          <>
            <rect x="96" y="72" width="32" height="10" fill={`url(#${idPrefix}-hatch)`} />
            <FxLine d="M 96 70 L 96 82 L 128 82 L 128 70" />
            <DisplacementArrow x1={112} y1={52} x2={112} y2={76} idPrefix={idPrefix} />
            <CalloutLabel x={112} y={42} text="Pure depression" color={FX_CRIMSON} size={7.2} bold />
          </>
        ) : isII ? (
          <>
            <rect x="102" y="72" width="22" height="10" fill={`url(#${idPrefix}-hatch)`} />
            <FxLine d="M 124 68 L 114 96 L 96 112" />
            <FxLine d="M 102 82 L 120 82" />
            <DisplacementArrow x1={112} y1={52} x2={112} y2={74} idPrefix={idPrefix} />
            <CalloutLabel x={112} y={42} text="Split + depress." color={FX_CRIMSON} size={7.2} bold />
          </>
        ) : (
          <>
            <FxLine d="M 120 68 L 106 96 L 92 108" />
            <CalloutLabel x={222} y={84} text="Lateral split" color={FX_CRIMSON} size={7.2} bold />
          </>
        )}
        <CalloutLabel x={74} y={142} text="Lat." size={6.8} />
        <CalloutLabel x={202} y={142} text="Med." size={6.8} />
      </g>
    ),
  };
}

function renderTibialShaft(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isComminuted = hasAny(key, 'comminuted', 'segmental', 'open') || idx === 2;
  const isSpiral = hasAny(key, 'spiral', 'oblique') || idx === 1;

  return {
    viewLabel: 'AP',
    badgeLabel: isComminuted ? 'COMMINUTED' : isSpiral ? 'SPIRAL / OBL.' : 'TRANSVERSE',
    showDisplacement: true,
    content: (
      <g>
        {/* Fibula */}
        <path d="M 164 34 L 176 34 L 176 164 L 164 164 Z" {...boneSecondaryStyle} />
        {/* Tibia */}
        <path d="M 110 30 L 146 30 L 144 86 L 112 96 Z" {...boneStyle} />
        <g transform="translate(6, 4)">
          <path d="M 112 102 L 144 92 L 146 164 L 110 164 Z" {...boneStyle} />
        </g>
        {isComminuted ? (
          <>
            <path d="M 116 86 L 144 80 L 148 106 L 122 108 Z" {...boneStyle} />
            <FxLine d="M 108 92 L 152 80" />
            <FxLine d="M 112 106 L 156 100" />
          </>
        ) : isSpiral ? (
          <FxLine d="M 148 76 L 128 96 L 108 112" />
        ) : (
          <FxLine d="M 106 94 L 150 92" />
        )}
        <FxLine d="M 160 100 L 180 96" color={FX_AMBER} />
        <DisplacementArrow x1={92} y1={118} x2={92} y2={82} idPrefix={idPrefix} />
        <CalloutLabel x={58} y={100} text="4 Ps check!" color={FX_CRIMSON} size={7.2} bold />
        <CalloutLabel x={222} y={96} text="Compartment" color={FX_AMBER} size={7} bold />
        <CalloutLabel x={222} y={107} text="syndrome" color={FX_AMBER} size={7} />
      </g>
    ),
  };
}

function renderAnkle(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isC = hasAny(key, 'weber c', 'supra', 'maisonneuve') || idx === 2;
  const isB = hasAny(key, 'weber b', 'trans') || idx === 1;
  const isBimal = hasAny(key, 'bimal', 'trimal') || idx === 3;

  return {
    viewLabel: 'MORTISE',
    badgeLabel: isBimal ? 'BI / TRIMAL' : isC ? 'WEBER C' : isB ? 'WEBER B' : 'WEBER A',
    showDisplacement: isB || isC || isBimal,
    content: (
      <g>
        {/* Syndesmosis zone */}
        <rect x="108" y="92" width="12" height="22" fill={CALLOUT_BLUE} opacity={0.18} />
        <line x1="104" y1="112" x2="128" y2="112" stroke={CALLOUT_BLUE} strokeWidth={1.1} strokeDasharray="2 2" />
        {/* Tibia + medial malleolus */}
        <path d="M 118 28 L 166 28 L 166 112 L 178 134 L 162 138 L 154 118 L 118 118 Z" {...boneStyle} />
        {/* Fibula + lateral malleolus */}
        <path d="M 88 28 L 106 28 L 106 138 L 88 136 Z" {...boneStyle} />
        {/* Talus */}
        <rect x="114" y="122" width="44" height="28" rx="4" {...boneSecondaryStyle} />
        {/* Fracture lines */}
        {isC ? (
          <>
            <FxLine d="M 82 68 L 112 78" />
            <CalloutLabel x={50} y={74} text="Supra-" color={FX_CRIMSON} size={7.2} bold />
            <CalloutLabel x={50} y={84} text="syndesmotic" color={FX_CRIMSON} size={6.8} />
          </>
        ) : isB || isBimal ? (
          <>
            <FxLine d="M 84 102 L 112 118" />
            {isBimal && <FxLine d="M 156 114 L 180 124" />}
            <CalloutLabel x={46} y={108} text="Trans-" color={FX_CRIMSON} size={7.2} bold />
            <CalloutLabel x={46} y={118} text="syndesmotic" color={FX_CRIMSON} size={6.8} />
          </>
        ) : (
          <>
            <FxLine d="M 84 126 L 110 126" color={FX_AMBER} />
            <CalloutLabel x={46} y={128} text="Infra-" color={FX_AMBER} size={7.2} bold />
            <CalloutLabel x={46} y={138} text="syndesmotic" color={FX_AMBER} size={6.8} />
          </>
        )}
        <CalloutLabel x={218} y={102} text="Syndesmosis" color={CALLOUT_BLUE} size={7} />
      </g>
    ),
  };
}

function renderCalcaneus(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isTongue = hasAny(key, 'tongue') || idx === 1;
  const isExtra = hasAny(key, 'extra', 'tuberosity') || idx === 2;

  return {
    viewLabel: 'LAT',
    badgeLabel: isTongue ? 'TONGUE-TYPE' : isExtra ? 'EXTRA-ARTIC.' : 'JOINT DEPRESS.',
    showDisplacement: true,
    content: (
      <g>
        {/* Talus */}
        <path d="M 102 68 L 154 68 C 166 78, 166 94, 150 98 L 96 96 Z" {...boneSecondaryStyle} />
        {/* Calcaneus profile */}
        <path
          d="M 64 102 C 74 96, 98 96, 128 100 L 176 92 C 194 94, 212 108, 212 128 C 212 142, 186 146, 148 144 C 110 142, 76 142, 60 132 Z"
          {...boneStyle}
        />
        {/* Bohler's angle lines */}
        <line x1="68" y1="100" x2="178" y2="92" stroke={CALLOUT_BLUE} strokeWidth={1.2} strokeDasharray="3 2" />
        <line x1="128" y1="100" x2="212" y2="108" stroke={CALLOUT_BLUE} strokeWidth={1.2} strokeDasharray="3 2" />
        <AngleArc cx={136} cy={96} r={24} startDeg={-5} endDeg={12} color={CALLOUT_BLUE} label="Böhler <20°" labelX={192} labelY={74} />
        {isTongue ? (
          <FxLine d="M 122 98 L 158 104 L 210 112" />
        ) : isExtra ? (
          <FxLine d="M 182 92 L 194 140" />
        ) : (
          <>
            <FxLine d="M 118 98 L 138 118 L 160 98" />
            <FxLine d="M 138 118 L 138 142" />
          </>
        )}
        <CalloutLabel x={140} y={162} text="Normal Böhler: 20°–40°" color={CALLOUT_BLUE} size={7.2} bold />
      </g>
    ),
  };
}

export function renderLowerPelvisSpineDiagram(
  args: SubtypeRenderArgs,
  idPrefix: string
): DiagramRenderResult | null {
  switch (args.fractureId) {
    case 'adult-spine':
      return renderSpine(args, idPrefix);
    case 'adult-pelvic-ring':
      return renderPelvicRing(args, idPrefix);
    case 'adult-acetabulum':
      return renderAcetabulum(args, idPrefix);
    case 'adult-femoral-neck':
      return renderFemoralNeck(args, idPrefix);
    case 'adult-intertrochanteric':
      return renderIntertrochanteric(args, idPrefix);
    case 'adult-femoral-shaft':
      return renderFemoralShaft(args, idPrefix);
    case 'adult-tibial-plateau':
      return renderTibialPlateau(args, idPrefix);
    case 'adult-tibial-shaft':
      return renderTibialShaft(args, idPrefix);
    case 'adult-ankle':
      return renderAnkle(args, idPrefix);
    case 'adult-calcaneus':
      return renderCalcaneus(args, idPrefix);
    default:
      return null;
  }
}
