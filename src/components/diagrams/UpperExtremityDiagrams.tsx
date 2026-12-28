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

function renderClavicle(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const isLateral = hasAny(key, 'lateral', 'distal', 'group ii', 'type ii', 'neer') || args.subtypeIndex === 1;
  const isMedial = hasAny(key, 'medial', 'proximal', 'group iii', 'type iii') || args.subtypeIndex === 2;

  if (isLateral && !isMedial) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'ALLMAN II',
      showDisplacement: true,
      content: (
        <g>
          {/* Coracoid + acromion */}
          <path d="M 192 104 L 222 104 Q 238 104 242 118 L 242 132 L 228 134 L 224 118 L 194 118 Z" {...boneSecondaryStyle} />
          <path d="M 170 116 Q 178 112 184 122 L 178 132 L 166 126 Z" {...boneSecondaryStyle} />
          {/* Torn CC ligaments */}
          <line x1="173" y1="90" x2="173" y2="112" stroke={FX_AMBER} strokeWidth={1.6} strokeDasharray="3 2" />
          <CalloutLabel x={148} y={108} text="CC lig." color={FX_AMBER} size={7.2} />
          {/* Medial shaft displaced superiorly */}
          <g transform="translate(0, -10) rotate(-4 120 82)">
            <path d="M 46 92 C 80 78, 130 72, 186 78 L 184 96 C 130 89, 80 96, 48 108 Z" {...boneStyle} />
          </g>
          {/* Lateral fragment */}
          <path d="M 190 78 C 208 80, 224 82, 232 88 L 228 102 C 216 96, 200 94, 188 94 Z" {...boneStyle} />
          <FxLine d="M 186 68 L 190 80 L 185 90 L 191 102" />
          <DisplacementArrow x1={152} y1={94} x2={152} y2={62} idPrefix={idPrefix} />
          <CalloutLabel x={140} y={56} text="SCM pull" color={FX_CRIMSON} size={7.2} />
          <CalloutLabel x={228} y={145} text="Acromion" />
          <CalloutLabel x={58} y={120} text="Sternum" />
        </g>
      ),
    };
  }

  if (isMedial) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'ALLMAN III',
      showDisplacement: false,
      content: (
        <g>
          {/* Manubrium outline */}
          <path d="M 28 76 L 56 76 L 62 138 L 28 138 Z" {...boneSecondaryStyle} />
          {/* Clavicle */}
          <path d="M 60 88 C 96 76, 150 70, 214 82 L 210 98 C 148 87, 98 94, 62 106 Z" {...boneStyle} />
          <path d="M 218 84 L 242 92 L 236 108 L 212 100 Z" {...boneSecondaryStyle} />
          <FxLine d="M 74 78 L 80 90 L 73 102 L 79 114" />
          <CalloutLabel x={96} y={120} text="Medial 1/3" color={FX_CRIMSON} bold />
          <CalloutLabel x={43} y={150} text="SC joint" />
          <CalloutLabel x={142} y={56} text="Check posterior displacement" color={CALLOUT_BLUE} size={7.2} />
        </g>
      ),
    };
  }

  // Default: Allman I midshaft displaced
  return {
    viewLabel: 'AP',
    badgeLabel: 'ALLMAN I',
    showDisplacement: true,
    content: (
      <g>
        <path d="M 24 88 L 48 88 L 52 136 L 24 136 Z" {...boneSecondaryStyle} />
        <path d="M 218 96 L 248 96 L 252 136 L 222 136 Z" {...boneSecondaryStyle} />
        {/* Medial fragment elevated */}
        <g transform="translate(8, -11) rotate(-5 95 86)">
          <path d="M 48 88 C 82 76, 114 73, 140 76 L 136 93 C 110 90, 82 93, 52 104 Z" {...boneStyle} />
        </g>
        {/* Lateral fragment drooped + shortened */}
        <g transform="translate(-8, 12) rotate(6 184 96)">
          <path d="M 134 78 C 166 76, 198 80, 224 88 L 220 104 C 194 96, 166 93, 134 95 Z" {...boneStyle} />
        </g>
        <FxLine d="M 142 62 L 136 78 L 146 92 L 132 108" />
        <DisplacementArrow x1={116} y1={132} x2={164} y2={132} idPrefix={idPrefix} doubleEnded />
        <CalloutLabel x={140} y={145} text="Shortening > 2 cm" color={FX_CRIMSON} size={7.5} bold />
        <CalloutLabel x={96} y={56} text="Midshaft (80%)" />
      </g>
    ),
  };
}

function renderProximalHumerus(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isFour = hasAny(key, '4-part', 'four', '4 part') || idx === 3;
  const isThree = hasAny(key, '3-part', 'three', '3 part') || idx === 2;
  const isTwo = hasAny(key, '2-part', 'two', '2 part', 'surgical neck') || idx === 1;

  if (isFour) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'NEER 4-PART',
      showDisplacement: true,
      content: (
        <g>
          {/* Head rotated/displaced */}
          <g transform="translate(4, -6) rotate(-14 140 60)">
            <ellipse cx="140" cy="62" rx="28" ry="26" {...boneStyle} />
            <circle cx="140" cy="62" r="24" fill={`url(#${idPrefix}-avn)`} opacity={0.45} />
          </g>
          {/* Greater tuberosity pulled laterally */}
          <g transform="translate(-14, -4)">
            <path d="M 102 68 L 118 64 L 118 98 L 98 92 Z" {...boneStyle} />
          </g>
          {/* Lesser tuberosity */}
          <g transform="translate(10, 2)">
            <path d="M 132 78 L 154 80 L 152 104 L 130 100 Z" {...boneStyle} />
          </g>
          {/* Shaft */}
          <path d="M 118 112 L 156 112 L 160 166 L 118 166 Z" {...boneStyle} />
          <FxLine d="M 108 66 L 116 86 L 114 106" />
          <FxLine d="M 112 104 L 138 100 L 164 106" />
          <FxLine d="M 138 72 L 136 98" />
          <CalloutLabel x={198} y={56} text="AVN risk high" color={FX_AMBER} bold />
          <CalloutLabel x={72} y={76} text="GT" color={FX_CRIMSON} bold />
          <CalloutLabel x={182} y={96} text="LT" color={FX_CRIMSON} bold />
          <DisplacementArrow x1={96} y1={72} x2={78} y2={62} idPrefix={idPrefix} />
        </g>
      ),
    };
  }

  if (isThree) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'NEER 3-PART',
      showDisplacement: true,
      content: (
        <g>
          <path d="M 122 44 C 154 34, 174 56, 166 88 L 118 90 C 110 68, 108 52, 122 44 Z" {...boneStyle} />
          {/* Greater tuberosity displaced */}
          <g transform="translate(-14, -5)">
            <path d="M 102 64 L 118 62 L 120 96 L 98 88 Z" {...boneStyle} />
          </g>
          {/* Shaft displaced medially */}
          <g transform="translate(8, 6)">
            <path d="M 120 104 L 156 104 L 158 162 L 120 162 Z" {...boneStyle} />
          </g>
          <FxLine d="M 108 60 L 116 94" />
          <FxLine d="M 114 96 L 142 94 L 168 100" />
          <DisplacementArrow x1={128} y1={134} x2={156} y2={134} idPrefix={idPrefix} />
          <CalloutLabel x={196} y={134} text="Pec major" color={FX_CRIMSON} size={7.2} />
          <CalloutLabel x={68} y={76} text="GT pull" color={FX_CRIMSON} size={7.2} />
        </g>
      ),
    };
  }

  if (isTwo) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'NEER 2-PART',
      showDisplacement: true,
      content: (
        <g>
          <path d="M 112 46 C 146 32, 174 54, 166 94 L 114 94 C 104 72, 102 56, 112 46 Z" {...boneStyle} />
          <g transform="translate(10, 6) rotate(5 142 130)">
            <path d="M 116 100 L 156 100 L 158 166 L 116 166 Z" {...boneStyle} />
          </g>
          <FxLine d="M 108 94 L 130 98 L 150 92 L 172 98" />
          <DisplacementArrow x1={164} y1={120} x2={192} y2={120} idPrefix={idPrefix} />
          <CalloutLabel x={208} y={88} text="Surgical neck" color={FX_CRIMSON} size={7.4} bold />
          <CalloutLabel x={212} y={120} text=">1 cm" color={FX_CRIMSON} size={7.2} />
        </g>
      ),
    };
  }

  return {
    viewLabel: 'AP',
    badgeLabel: 'NEER 1-PART',
    content: (
      <g>
        <path d="M 112 46 C 146 32, 174 54, 166 98 L 160 166 L 118 166 L 116 98 C 104 76, 102 58, 112 46 Z" {...boneStyle} />
        <FxLine d="M 114 95 L 136 99 L 156 93 L 167 98" dashed color={FX_AMBER} />
        <CalloutLabel x={208} y={96} text="Nondisplaced" color={FX_AMBER} bold />
        <CalloutLabel x={208} y={108} text="<1 cm / <45°" size={7.2} />
      </g>
    ),
  };
}

function renderHumeralShaft(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isComminuted = hasAny(key, 'comminuted', 'butterfly', 'segmental') || idx === 3;
  const isSpiral = hasAny(key, 'spiral') || idx === 2;
  const isOblique = hasAny(key, 'oblique') || idx === 1;

  const baseTop = 'M 122 28 L 158 28 L 154 90 L 124 90 Z';
  const baseBot = 'M 124 96 L 154 96 L 158 164 L 122 164 Z';

  if (isComminuted) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'COMMINUTED',
      showDisplacement: true,
      content: (
        <g>
          <path d="M 122 28 L 158 28 L 154 80 L 124 88 Z" {...boneStyle} />
          <path d="M 126 106 L 154 98 L 158 164 L 122 164 Z" {...boneStyle} />
          {/* Butterfly fragment */}
          <path d="M 156 78 L 176 92 L 158 110 L 146 92 Z" {...boneStyle} />
          <FxLine d="M 120 88 L 142 84 L 160 78" />
          <FxLine d="M 122 106 L 144 102 L 162 108" />
          <DisplacementArrow x1={178} y1={92} x2={198} y2={92} idPrefix={idPrefix} />
          <CalloutLabel x={218} y={92} text="Butterfly" color={FX_CRIMSON} size={7.2} />
          <CalloutLabel x={82} y={114} text="Radial n." color={CALLOUT_BLUE} size={7.2} />
          <path d="M 118 52 Q 98 92 152 134" fill="none" stroke={CALLOUT_BLUE} strokeWidth={1.3} strokeDasharray="3 2" />
        </g>
      ),
    };
  }

  if (isSpiral) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'SPIRAL',
      showDisplacement: true,
      content: (
        <g>
          <path d="M 122 28 L 158 28 L 156 74 L 124 114 Z" {...boneStyle} />
          <g transform="translate(5, 3)">
            <path d="M 156 76 L 158 164 L 122 164 L 124 116 Z" {...boneStyle} />
          </g>
          <FxLine d="M 159 72 L 144 86 L 138 100 L 122 117" />
          <path d="M 164 62 Q 190 96 164 130" fill="none" stroke={CALLOUT_BLUE} strokeWidth={1.3} strokeDasharray="3 2" />
          <CalloutLabel x={208} y={94} text="Holstein-Lewis?" color={CALLOUT_BLUE} size={7} />
          <CalloutLabel x={84} y={92} text="Distal 1/3" size={7.2} />
        </g>
      ),
    };
  }

  if (isOblique) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'OBLIQUE',
      showDisplacement: true,
      content: (
        <g>
          <path d="M 122 28 L 158 28 L 156 80 L 124 106 Z" {...boneStyle} />
          <g transform="translate(5, 5)">
            <path d="M 154 80 L 158 164 L 122 164 L 124 106 Z" {...boneStyle} />
          </g>
          <FxLine d="M 119 109 L 161 77" />
          <DisplacementArrow x1={164} y1={116} x2={164} y2={92} idPrefix={idPrefix} />
          <CalloutLabel x={206} y={102} text="Shortening" color={FX_CRIMSON} size={7.2} />
        </g>
      ),
    };
  }

  return {
    viewLabel: 'AP',
    badgeLabel: 'TRANSVERSE',
    showDisplacement: true,
    content: (
      <g>
        <path d={baseTop} {...boneStyle} />
        <g transform="translate(8, 2) rotate(5 140 120)">
          <path d={baseBot} {...boneStyle} />
        </g>
        <FxLine d="M 118 93 L 136 90 L 150 96 L 164 92" />
        <path d="M 118 52 Q 100 94 152 138" fill="none" stroke={CALLOUT_BLUE} strokeWidth={1.3} strokeDasharray="3 2" />
        <CalloutLabel x={78} y={96} text="Radial nerve" color={CALLOUT_BLUE} size={7.2} />
        <DisplacementArrow x1={168} y1={122} x2={192} y2={122} idPrefix={idPrefix} />
      </g>
    ),
  };
}

function renderDistalHumerus(args: SubtypeRenderArgs, _idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isC = hasAny(key, 'type c', 'complete', 'intercondylar', 'bicondylar', 't-type', 'y-type') || idx === 2;
  const isB = hasAny(key, 'type b', 'partial', 'capitellum', 'trochlea', 'unicondylar') || idx === 1;

  const humerusOutline =
    'M 122 28 L 158 28 L 160 88 C 174 106, 190 120, 188 138 C 186 150, 174 156, 158 152 C 148 150, 132 150, 122 152 C 106 156, 94 150, 92 138 C 90 120, 106 106, 120 88 Z';

  if (isC) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'AO 13-C',
      showDisplacement: true,
      content: (
        <g>
          <path d={humerusOutline} {...boneStyle} />
          <FxLine d="M 102 108 L 140 105 L 178 109" />
          <FxLine d="M 140 105 L 138 154" />
          <CalloutLabel x={216} y={108} text="T / Y pattern" color={FX_CRIMSON} bold />
          <CalloutLabel x={140} y={166} text="Intra-articular" color={FX_CRIMSON} size={7.2} />
        </g>
      ),
    };
  }

  if (isB) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'AO 13-B',
      showDisplacement: true,
      content: (
        <g>
          <path d={humerusOutline} {...boneStyle} />
          <FxLine d="M 156 96 L 146 124 L 136 154" />
          <CalloutLabel x={210} y={128} text="Partial articular" color={FX_CRIMSON} size={7.2} bold />
          <CalloutLabel x={82} y={140} text="Intact column" size={7} />
        </g>
      ),
    };
  }

  return {
    viewLabel: 'AP',
    badgeLabel: 'AO 13-A',
    content: (
      <g>
        <path d={humerusOutline} {...boneStyle} />
        <FxLine d="M 104 106 L 130 100 L 154 106 L 176 102" />
        <CalloutLabel x={214} y={104} text="Extra-articular" color={FX_CRIMSON} size={7.2} bold />
        <CalloutLabel x={140} y={166} text="Joint surface intact" color={CALLOUT_BLUE} size={7.2} />
      </g>
    ),
  };
}

function renderRadialHead(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isIV = hasAny(key, 'mason iv', 'type iv', 'dislocation') || idx === 3;
  const isIII = hasAny(key, 'mason iii', 'type iii', 'comminuted') || idx === 2;
  const isII = hasAny(key, 'mason ii', 'type ii', 'partial', 'displaced') || idx === 1;

  return {
    viewLabel: 'AP',
    badgeLabel: isIV ? 'MASON IV' : isIII ? 'MASON III' : isII ? 'MASON II' : 'MASON I',
    showDisplacement: isII || isIII || isIV,
    content: (
      <g>
        {/* Distal humerus capitellum */}
        <path
          d={
            isIV
              ? 'M 94 26 L 182 26 L 184 54 C 168 68, 126 68, 96 54 Z'
              : 'M 94 34 L 182 34 L 184 68 C 168 82, 126 82, 96 68 Z'
          }
          {...boneSecondaryStyle}
        />
        {/* Ulna */}
        <path d="M 150 86 L 184 86 L 182 162 L 154 162 Z" {...boneSecondaryStyle} />
        {/* Radius */}
        <g transform={isIV ? 'translate(-8, 16)' : undefined}>
          <path d="M 102 88 L 138 88 L 134 106 L 132 162 L 108 162 L 106 106 Z" {...boneStyle} />
          {isIII || isIV ? (
            <>
              <FxLine d="M 118 86 L 122 106" />
              <FxLine d="M 102 98 L 120 94 L 138 100" />
              <FxLine d="M 110 88 L 128 104" />
            </>
          ) : isII ? (
            <>
              <g transform="translate(-4, 4)">
                <path d="M 100 88 L 116 88 L 114 104 L 104 102 Z" {...boneStyle} />
              </g>
              <FxLine d="M 117 86 L 114 106 L 102 103" />
              <DisplacementArrow x1={96} y1={94} x2={82} y2={98} idPrefix={idPrefix} />
            </>
          ) : (
            <FxLine d="M 118 88 L 116 104" dashed color={FX_AMBER} />
          )}
        </g>
        <CalloutLabel
          x={216}
          y={104}
          text={isIV ? 'Dislocation!' : isIII ? 'Comminuted' : isII ? '>2 mm step-off' : 'Nondisplaced'}
          color={isII || isIII || isIV ? FX_CRIMSON : FX_AMBER}
          bold
        />
        {isIV && <DisplacementArrow x1={120} y1={72} x2={106} y2={92} idPrefix={idPrefix} />}
      </g>
    ),
  };
}

function renderOlecranon(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isIII = hasAny(key, 'mayo iii', 'type iii', 'unstable') || idx === 2;
  const isII = hasAny(key, 'mayo ii', 'type ii', 'displaced') || idx === 1;

  return {
    viewLabel: 'LAT',
    badgeLabel: isIII ? 'MAYO III' : isII ? 'MAYO II' : 'MAYO I',
    showDisplacement: isII || isIII,
    content: (
      <g>
        {/* Distal humerus */}
        <path
          d={isIII ? 'M 108 26 L 138 26 L 142 74 C 142 92, 120 96, 108 82 Z' : 'M 108 32 L 138 32 L 140 84 C 140 102, 118 106, 108 92 Z'}
          {...boneSecondaryStyle}
        />
        {/* Olecranon + ulna */}
        <g transform={isII || isIII ? 'translate(-12, -10)' : undefined}>
          <path d="M 88 78 C 88 64, 104 64, 110 76 L 114 98 L 92 98 Z" {...boneStyle} />
        </g>
        <path d="M 94 102 L 124 102 C 144 102, 146 112, 146 112 L 222 112 L 222 134 L 94 134 Z" {...boneStyle} />
        <FxLine d="M 88 99 L 122 101" dashed={!isII && !isIII} color={isII || isIII ? FX_CRIMSON : FX_AMBER} />
        {(isII || isIII) && (
          <>
            <DisplacementArrow x1={82} y1={88} x2={68} y2={62} idPrefix={idPrefix} />
            <CalloutLabel x={56} y={54} text="Triceps pull" color={FX_CRIMSON} size={7.2} />
          </>
        )}
        <CalloutLabel
          x={198}
          y={78}
          text={isIII ? 'Ulnohumeral unstable' : isII ? 'Gap > 2 mm' : 'Gap < 2 mm'}
          color={isII || isIII ? FX_CRIMSON : FX_AMBER}
          bold
        />
      </g>
    ),
  };
}

function renderForearm(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isMonteggia = hasAny(key, 'monteggia') || idx === 2;
  const isGaleazzi = hasAny(key, 'galeazzi') || idx === 1;
  const isNightstick = hasAny(key, 'nightstick', 'isolated ulna') || idx === 3;

  if (isMonteggia) {
    return {
      viewLabel: 'LAT',
      badgeLabel: 'MONTEGGIA',
      showDisplacement: true,
      content: (
        <g>
          {/* Capitellum */}
          <path d="M 48 56 L 86 56 C 98 68, 96 86, 82 92 L 48 92 Z" {...boneSecondaryStyle} />
          {/* Ulna fractured proximally */}
          <path d="M 74 106 L 136 106 L 136 128 L 74 128 Z" {...boneStyle} />
          <path d="M 142 108 L 236 108 L 236 126 L 142 126 Z" {...boneStyle} />
          <FxLine d="M 138 100 L 140 116 L 136 132" />
          {/* Radius head dislocated anteriorly */}
          <g transform="translate(0, -14) rotate(-6 140 78)">
            <path d="M 88 70 L 236 74 L 236 90 L 88 88 Z" {...boneStyle} />
          </g>
          <DisplacementArrow x1={96} y1={84} x2={96} y2={58} idPrefix={idPrefix} />
          <CalloutLabel x={160} y={48} text="Radial head dislocated" color={FX_CRIMSON} bold />
          <CalloutLabel x={156} y={146} text="Proximal ulna fx" color={FX_CRIMSON} size={7.4} />
        </g>
      ),
    };
  }

  if (isGaleazzi) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'GALEAZZI',
      showDisplacement: true,
      content: (
        <g>
          {/* Ulna intact + DRUJ disruption */}
          <path d="M 46 112 L 232 112 L 232 128 L 46 128 Z" {...boneStyle} />
          {/* Radius distal 1/3 fx */}
          <path d="M 46 72 L 166 72 L 164 92 L 46 92 Z" {...boneStyle} />
          <g transform="translate(-4, 6) rotate(5 200 84)">
            <path d="M 174 70 L 234 66 L 234 94 L 174 90 Z" {...boneStyle} />
          </g>
          <FxLine d="M 168 62 L 166 80 L 172 98" />
          {/* DRUJ injury */}
          <circle cx="232" cy="103" r="10" fill="none" stroke={FX_AMBER} strokeWidth={1.6} strokeDasharray="3 2" />
          <CalloutLabel x={228} y={148} text="DRUJ disrupted" color={FX_AMBER} bold />
          <CalloutLabel x={156} y={50} text="Distal radius fx" color={FX_CRIMSON} size={7.4} />
        </g>
      ),
    };
  }

  if (isNightstick) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'NIGHTSTICK',
      content: (
        <g>
          {/* Radius intact */}
          <path d="M 46 72 L 234 72 L 234 90 L 46 90 Z" {...boneSecondaryStyle} />
          {/* Ulna isolated fx */}
          <path d="M 46 112 L 138 112 L 136 130 L 46 130 Z" {...boneStyle} />
          <path d="M 142 112 L 234 112 L 234 130 L 142 130 Z" {...boneStyle} />
          <FxLine d="M 139 104 L 141 120 L 137 136" />
          <CalloutLabel x={140} y={150} text="Isolated ulna shaft" color={FX_CRIMSON} bold />
          <CalloutLabel x={140} y={54} text="Radius intact" size={7.2} />
        </g>
      ),
    };
  }

  return {
    viewLabel: 'AP',
    badgeLabel: 'BOTH-BONE',
    showDisplacement: true,
    content: (
      <g>
        <path d="M 46 72 L 134 72 L 132 90 L 46 90 Z" {...boneStyle} />
        <g transform="translate(2, -6)">
          <path d="M 138 72 L 234 72 L 234 90 L 138 90 Z" {...boneStyle} />
        </g>
        <path d="M 46 112 L 146 112 L 144 130 L 46 130 Z" {...boneStyle} />
        <g transform="translate(2, 6)">
          <path d="M 150 112 L 234 112 L 234 130 L 150 130 Z" {...boneStyle} />
        </g>
        <FxLine d="M 134 60 L 137 78 L 132 96" />
        <FxLine d="M 147 104 L 149 122 L 145 138" />
        <CalloutLabel x={140} y={154} text="Radius + Ulna shaft" color={FX_CRIMSON} bold />
      </g>
    ),
  };
}

function renderDistalRadius(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isBarton = hasAny(key, 'barton') || idx === 2;
  const isSmith = hasAny(key, 'smith', 'volar') || idx === 1;
  const isChauffeur = hasAny(key, 'chauffeur', 'styloid', 'hutchinson') || idx === 3;

  if (isChauffeur) {
    return {
      viewLabel: 'AP',
      badgeLabel: 'CHAUFFEUR',
      content: (
        <g>
          <path d="M 102 156 L 102 82 C 102 72, 114 66, 128 66 C 142 66, 148 76, 148 88 L 148 156 Z" {...boneStyle} />
          <path d="M 162 156 L 162 96 C 162 88, 178 88, 178 96 L 178 156 Z" {...boneSecondaryStyle} />
          <FxLine d="M 98 92 L 118 76 L 132 62" />
          <CalloutLabel x={212} y={84} text="Radial styloid" color={FX_CRIMSON} bold />
          <CalloutLabel x={125} y={48} text="Intra-articular" color={CALLOUT_BLUE} size={7.2} />
        </g>
      ),
    };
  }

  if (isBarton) {
    return {
      viewLabel: 'LAT',
      badgeLabel: 'BARTON',
      showDisplacement: true,
      content: (
        <g>
          {/* Carpus shifted volarly */}
          <g transform="translate(10, -4)">
            <ellipse cx="144" cy="60" rx="22" ry="12" {...boneSecondaryStyle} />
          </g>
          <path d="M 116 158 L 116 86 C 116 74, 160 74, 160 88 L 160 158 Z" {...boneStyle} />
          <g transform="translate(7, -5)">
            <path d="M 142 74 L 164 78 L 160 108 L 142 102 Z" {...boneStyle} />
          </g>
          <FxLine d="M 142 68 L 148 92 L 164 110" />
          <DisplacementArrow x1={168} y1={84} x2={194} y2={76} idPrefix={idPrefix} />
          <CalloutLabel x={214} y={66} text="Articular shear" color={FX_CRIMSON} bold />
          <CalloutLabel x={84} y={120} text="Dorsal" size={7} />
          <CalloutLabel x={196} y={120} text="Volar" size={7} />
        </g>
      ),
    };
  }

  if (isSmith) {
    return {
      viewLabel: 'LAT',
      badgeLabel: 'SMITH',
      showDisplacement: true,
      content: (
        <g>
          <path d="M 116 158 L 116 106 L 160 106 L 160 158 Z" {...boneStyle} />
          {/* Distal fragment tilted volarly (right) */}
          <g transform="translate(10, 0) rotate(22 138 100)">
            <path d="M 114 74 L 162 74 L 160 104 L 116 104 Z" {...boneStyle} />
            <ellipse cx="138" cy="54" rx="22" ry="11" {...boneSecondaryStyle} />
          </g>
          <FxLine d="M 110 104 L 138 100 L 168 106" />
          <DisplacementArrow x1={162} y1={68} x2={194} y2={68} idPrefix={idPrefix} />
          <CalloutLabel x={216} y={56} text="Volar tilt" color={FX_CRIMSON} bold />
          <CalloutLabel x={80} y={126} text="Dorsal" size={7} />
          <CalloutLabel x={196} y={126} text="Volar" size={7} />
        </g>
      ),
    };
  }

  // Default: Colles (dorsal tilt)
  return {
    viewLabel: 'LAT',
    badgeLabel: 'COLLES',
    showDisplacement: true,
    content: (
      <g>
        <path d="M 118 158 L 118 106 L 162 106 L 162 158 Z" {...boneStyle} />
        {/* Distal fragment tilted dorsally (left) */}
        <g transform="translate(-10, 0) rotate(-22 140 100)">
          <path d="M 116 74 L 164 74 L 162 104 L 118 104 Z" {...boneStyle} />
          <ellipse cx="140" cy="54" rx="22" ry="11" {...boneSecondaryStyle} />
        </g>
        <FxLine d="M 110 104 L 138 108 L 168 102" />
        <DisplacementArrow x1={116} y1={68} x2={82} y2={68} idPrefix={idPrefix} />
        <AngleArc cx={138} cy={104} r={34} startDeg={-90} endDeg={-114} color={CALLOUT_BLUE} label="Dorsal" labelX={124} labelY={40} />
        <CalloutLabel x={60} y={56} text="Dorsal tilt" color={FX_CRIMSON} bold />
        <CalloutLabel x={80} y={130} text="Dorsal" size={7} />
        <CalloutLabel x={198} y={130} text="Volar" size={7} />
      </g>
    ),
  };
}

function renderScaphoid(args: SubtypeRenderArgs, idPrefix: string): DiagramRenderResult {
  const key = combineKey(args.subtypeId, args.subtypeName);
  const idx = args.subtypeIndex;
  const isProximal = hasAny(key, 'proximal') || idx === 2;
  const isDistal = hasAny(key, 'distal', 'tuberosity', 'tubercle') || idx === 0;

  return {
    viewLabel: 'AP',
    badgeLabel: isProximal ? 'PROXIMAL POLE' : isDistal ? 'DISTAL POLE' : 'WAIST (65%)',
    content: (
      <g>
        {/* Distal radius outline */}
        <path d="M 76 154 L 76 122 C 98 114, 152 114, 178 124 L 178 154 Z" {...boneSecondaryStyle} />
        {/* Lunate */}
        <path d="M 148 92 C 154 78, 178 78, 184 94 C 180 110, 156 112, 148 92 Z" {...boneSecondaryStyle} />
        {/* Scaphoid peanut shape */}
        <path
          d="M 96 68 C 102 48, 130 48, 134 68 C 136 82, 144 92, 144 104 C 144 118, 114 124, 102 110 C 94 98, 92 84, 96 68 Z"
          {...boneStyle}
        />
        {isProximal && (
          <path
            d="M 100 94 C 114 90, 134 90, 142 98 C 142 114, 114 122, 102 108 Z"
            fill={`url(#${idPrefix}-avn)`}
          />
        )}
        {/* Fracture line */}
        {isProximal ? (
          <FxLine d="M 96 96 L 122 92 L 146 96" />
        ) : isDistal ? (
          <FxLine d="M 92 70 L 116 66 L 136 72" />
        ) : (
          <FxLine d="M 93 85 L 120 80 L 144 85" />
        )}
        {/* Retrograde blood supply arrow */}
        <DisplacementArrow x1={182} y1={56} x2={138} y2={68} idPrefix={idPrefix} color="blue" />
        <CalloutLabel x={214} y={56} text="Retrograde flow" color={CALLOUT_BLUE} size={7.2} />
        <CalloutLabel
          x={210}
          y={102}
          text={isProximal ? 'Very high AVN!' : isDistal ? 'Good healing' : 'Moderate AVN'}
          color={isProximal ? FX_CRIMSON : isDistal ? CALLOUT_BLUE : FX_AMBER}
          bold
        />
      </g>
    ),
  };
}

export function renderUpperExtremityDiagram(
  args: SubtypeRenderArgs,
  idPrefix: string
): DiagramRenderResult | null {
  switch (args.fractureId) {
    case 'adult-clavicle':
      return renderClavicle(args, idPrefix);
    case 'adult-proximal-humerus':
      return renderProximalHumerus(args, idPrefix);
    case 'adult-humeral-shaft':
      return renderHumeralShaft(args, idPrefix);
    case 'adult-distal-humerus':
      return renderDistalHumerus(args, idPrefix);
    case 'adult-radial-head':
      return renderRadialHead(args, idPrefix);
    case 'adult-olecranon':
      return renderOlecranon(args, idPrefix);
    case 'adult-forearm':
      return renderForearm(args, idPrefix);
    case 'adult-distal-radius':
      return renderDistalRadius(args, idPrefix);
    case 'adult-scaphoid':
      return renderScaphoid(args, idPrefix);
    default:
      return null;
  }
}
