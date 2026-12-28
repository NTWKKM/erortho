import React from 'react';

export const FX_CRIMSON = '#e11d48';
export const FX_AMBER = '#f59e0b';
export const PHYSIS_TEAL = '#0d9488';
export const CALLOUT_BLUE = '#0284c7';
export const LIGAMENT_SLATE = '#64748b';

export interface SubtypeRenderArgs {
  fractureId: string;
  subtypeId: string;
  subtypeIndex: number;
  subtypeName: string;
}

export interface DiagramRenderResult {
  content: React.ReactNode;
  viewLabel?: string;
  badgeLabel?: string;
  showDisplacement?: boolean;
  showPhysis?: boolean;
}

/** Case-insensitive keyword helper for secondary matching alongside subtypeIndex. */
export function hasAny(text: string, ...keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

export function combineKey(subtypeId: string, subtypeName: string): string {
  return `${subtypeId} ${subtypeName}`.toLowerCase();
}

export function DiagramDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker
        id={`${idPrefix}-arr-fx`}
        viewBox="0 0 8 8"
        refX="6.5"
        refY="4"
        markerWidth="5"
        markerHeight="5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 7 4 L 1 7 z" fill={FX_CRIMSON} />
      </marker>
      <marker
        id={`${idPrefix}-arr-amber`}
        viewBox="0 0 8 8"
        refX="6.5"
        refY="4"
        markerWidth="5"
        markerHeight="5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 7 4 L 1 7 z" fill={FX_AMBER} />
      </marker>
      <marker
        id={`${idPrefix}-arr-blue`}
        viewBox="0 0 8 8"
        refX="6.5"
        refY="4"
        markerWidth="5"
        markerHeight="5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 7 4 L 1 7 z" fill={CALLOUT_BLUE} />
      </marker>
      <pattern
        id={`${idPrefix}-hatch`}
        width="6"
        height="6"
        patternTransform="rotate(45 0 0)"
        patternUnits="userSpaceOnUse"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="6"
          stroke={FX_CRIMSON}
          strokeWidth="1"
          strokeOpacity="0.35"
        />
      </pattern>
      <pattern
        id={`${idPrefix}-avn`}
        width="5"
        height="5"
        patternTransform="rotate(-45 0 0)"
        patternUnits="userSpaceOnUse"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="5"
          stroke={FX_AMBER}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
      </pattern>
    </defs>
  );
}

export function FxLine({
  d,
  color = FX_CRIMSON,
  strokeWidth = 2.4,
  dashed = false,
}: {
  d: string;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
}) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke="var(--bg-surface)"
        strokeWidth={strokeWidth + 2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.75}
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? '4 2.5' : undefined}
      />
    </g>
  );
}

export function PhysisBand({
  d,
  strokeWidth = 4.2,
}: {
  d: string;
  strokeWidth?: number;
}) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={PHYSIS_TEAL}
        strokeWidth={strokeWidth + 1.5}
        strokeOpacity="0.22"
        strokeLinecap="round"
      />
      <path
        d={d}
        fill="none"
        stroke={PHYSIS_TEAL}
        strokeWidth={Math.max(1.8, strokeWidth - 1.5)}
        strokeDasharray="3.5 2.5"
        strokeLinecap="round"
      />
    </g>
  );
}

export function DisplacementArrow({
  x1,
  y1,
  x2,
  y2,
  idPrefix,
  color = 'fx',
  doubleEnded = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  idPrefix: string;
  color?: 'fx' | 'amber' | 'blue';
  doubleEnded?: boolean;
}) {
  const stroke =
    color === 'blue' ? CALLOUT_BLUE : color === 'amber' ? FX_AMBER : FX_CRIMSON;
  const marker = `url(#${idPrefix}-arr-${color})`;
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={stroke}
      strokeWidth={1.6}
      markerEnd={marker}
      markerStart={doubleEnded ? marker : undefined}
      strokeLinecap="round"
    />
  );
}

export function CalloutLabel({
  x,
  y,
  text,
  align = 'middle',
  color = 'var(--text-secondary)',
  size = 8.2,
  bold = false,
}: {
  x: number;
  y: number;
  text: string;
  align?: 'start' | 'middle' | 'end';
  color?: string;
  size?: number;
  bold?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={align}
      dominantBaseline="middle"
      fill={color}
      fontSize={size}
      fontWeight={bold ? 700 : 600}
      fontFamily="ui-sans-serif, system-ui, sans-serif"
      paintOrder="stroke"
      stroke="var(--bg-surface-muted)"
      strokeWidth="3"
      strokeLinejoin="round"
      letterSpacing="0.02em"
    >
      {text}
    </text>
  );
}

export function AngleArc({
  cx,
  cy,
  r,
  startDeg,
  endDeg,
  color = CALLOUT_BLUE,
  label,
  labelX,
  labelY,
}: {
  cx: number;
  cy: number;
  r: number;
  startDeg: number;
  endDeg: number;
  color?: string;
  label?: string;
  labelX?: number;
  labelY?: number;
}) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(toRad(startDeg));
  const y1 = cy + r * Math.sin(toRad(startDeg));
  const x2 = cx + r * Math.cos(toRad(endDeg));
  const y2 = cy + r * Math.sin(toRad(endDeg));
  const sweep = endDeg >= startDeg ? 1 : 0;
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return (
    <g>
      <path
        d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
        fill="none"
        stroke={color}
        strokeWidth={1.3}
        strokeDasharray="2 1.5"
      />
      {label && (
        <CalloutLabel
          x={labelX ?? cx + (r + 10) * Math.cos(toRad((startDeg + endDeg) / 2))}
          y={labelY ?? cy + (r + 10) * Math.sin(toRad((startDeg + endDeg) / 2))}
          text={label}
          color={color}
          size={7.8}
          bold
        />
      )}
    </g>
  );
}

export function ViewTag({ label }: { label: string }) {
  const width = Math.max(28, label.length * 5.8 + 10);
  return (
    <g transform="translate(8, 8)">
      <rect
        x={0}
        y={0}
        width={width}
        height={15}
        rx={3}
        fill="var(--bg-surface)"
        stroke="var(--border-subtle)"
        strokeWidth={0.8}
        opacity={0.92}
      />
      <text
        x={width / 2}
        y={7.8}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="var(--text-secondary)"
        fontSize={7.2}
        fontWeight={700}
        letterSpacing="0.06em"
      >
        {label}
      </text>
    </g>
  );
}

export function BadgeTag({ label, tone = 'fx' }: { label: string; tone?: 'fx' | 'teal' | 'blue' }) {
  const width = Math.max(36, label.length * 5.3 + 12);
  const x = 272 - width;
  const stroke =
    tone === 'teal' ? PHYSIS_TEAL : tone === 'blue' ? CALLOUT_BLUE : FX_CRIMSON;
  return (
    <g transform={`translate(${x}, 8)`}>
      <rect
        x={0}
        y={0}
        width={width}
        height={15}
        rx={3}
        fill="var(--bg-surface)"
        stroke={stroke}
        strokeWidth={0.9}
        opacity={0.95}
      />
      <text
        x={width / 2}
        y={7.8}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={stroke}
        fontSize={7.2}
        fontWeight={700}
        letterSpacing="0.04em"
      >
        {label}
      </text>
    </g>
  );
}

export function LegendStrip({
  showPhysis,
  showDisplacement,
  idPrefix,
}: {
  showPhysis: boolean;
  showDisplacement: boolean;
  idPrefix: string;
}) {
  const items: Array<{ label: string; glyph: React.ReactNode; w: number }> = [
    {
      label: 'FX LINE',
      w: 54,
      glyph: (
        <line
          x1={0}
          y1={0}
          x2={12}
          y2={0}
          stroke={FX_CRIMSON}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      ),
    },
  ];
  if (showPhysis) {
    items.push({
      label: 'PHYSIS',
      w: 52,
      glyph: (
        <line
          x1={0}
          y1={0}
          x2={12}
          y2={0}
          stroke={PHYSIS_TEAL}
          strokeWidth={2.6}
          strokeDasharray="3 2"
          strokeLinecap="round"
        />
      ),
    });
  }
  if (showDisplacement) {
    items.push({
      label: 'DISPLACEMENT',
      w: 84,
      glyph: (
        <line
          x1={0}
          y1={0}
          x2={12}
          y2={0}
          stroke={FX_CRIMSON}
          strokeWidth={1.5}
          markerEnd={`url(#${idPrefix}-arr-fx)`}
        />
      ),
    });
  }

  let cursor = 10;
  return (
    <g transform="translate(0, 181)">
      <line
        x1={0}
        y1={0}
        x2={280}
        y2={0}
        stroke="var(--border-subtle)"
        strokeWidth={0.8}
      />
      <rect x={0} y={0} width={280} height={19} fill="var(--bg-surface)" opacity={0.78} />
      {items.map((item) => {
        const node = (
          <g key={item.label} transform={`translate(${cursor}, 10)`}>
            {item.glyph}
            <text
              x={16}
              y={0.5}
              dominantBaseline="middle"
              fill="var(--text-muted)"
              fontSize={6.8}
              fontWeight={700}
              letterSpacing="0.06em"
            >
              {item.label}
            </text>
          </g>
        );
        cursor += item.w + 8;
        return node;
      })}
      <text
        x={271}
        y={10.5}
        textAnchor="end"
        dominantBaseline="middle"
        fill="var(--text-muted)"
        fontSize={6.3}
        opacity={0.75}
        letterSpacing="0.05em"
      >
        SCHEMATIC
      </text>
    </g>
  );
}

/** Convenience bone fill/stroke attributes. */
export const boneStyle = {
  fill: 'var(--bone-fill)',
  stroke: 'var(--bone-stroke)',
  strokeWidth: 1.8,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

export const boneSecondaryStyle = {
  fill: 'var(--bone-fill)',
  stroke: 'var(--bone-stroke)',
  strokeWidth: 1.3,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
  opacity: 0.72,
};
