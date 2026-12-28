import { useId } from 'react';
import type { FractureId, PatientGroup } from '../../types/fracture';
import {
  BadgeTag,
  boneStyle,
  CalloutLabel,
  DiagramDefs,
  type DiagramRenderResult,
  FxLine,
  LegendStrip,
  ViewTag,
} from './diagramPrimitives';
import { renderLowerPelvisSpineDiagram } from './LowerPelvisSpineDiagrams';
import { renderPediatricDiagram } from './PediatricDiagrams';
import { renderUpperExtremityDiagram } from './UpperExtremityDiagrams';

export interface FractureDiagramSvgProps {
  fractureId: FractureId;
  subtypeId: string;
  subtypeIndex: number;
  subtypeName: string;
  patientGroup: PatientGroup;
  className?: string;
}

export function FractureDiagramSvg({
  fractureId,
  subtypeId,
  subtypeIndex,
  subtypeName,
  patientGroup,
  className,
}: FractureDiagramSvgProps) {
  const rawId = useId();
  const idPrefix = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const args = { fractureId, subtypeId, subtypeIndex, subtypeName };
  const result: DiagramRenderResult =
    renderUpperExtremityDiagram(args, idPrefix) ??
    renderLowerPelvisSpineDiagram(args, idPrefix) ??
    renderPediatricDiagram(args, idPrefix) ?? {
      viewLabel: 'AP',
      content: (
        <g>
          <path d="M 118 38 L 162 38 L 160 156 L 120 156 Z" {...boneStyle} />
          <FxLine d="M 112 96 L 168 94" />
          <CalloutLabel x={140} y={168} text={subtypeName} />
        </g>
      ),
    };

  const showPhysis =
    result.showPhysis ??
    (patientGroup === 'pediatric' || fractureId.startsWith('peds-'));
  const showDisplacement = Boolean(result.showDisplacement);

  return (
    <svg
      viewBox="0 0 280 200"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${subtypeName} fracture schematic`}
      className={className}
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        backgroundColor: 'var(--bg-surface-muted)',
        borderRadius: '0.5rem',
      }}
    >
      <title>{`${subtypeName} fracture schematic`}</title>
      <DiagramDefs idPrefix={idPrefix} />

      {/* Subtle radiographic grid */}
      <g stroke="var(--border-subtle)" strokeWidth={0.5} opacity={0.4}>
        <line x1="70" y1="0" x2="70" y2="181" />
        <line x1="140" y1="0" x2="140" y2="181" />
        <line x1="210" y1="0" x2="210" y2="181" />
        <line x1="0" y1="45" x2="280" y2="45" />
        <line x1="0" y1="90" x2="280" y2="90" />
        <line x1="0" y1="135" x2="280" y2="135" />
      </g>

      {result.content}

      {result.viewLabel && <ViewTag label={result.viewLabel} />}
      {result.badgeLabel && (
        <BadgeTag
          label={result.badgeLabel}
          tone={showPhysis ? 'teal' : showDisplacement ? 'fx' : 'blue'}
        />
      )}

      <LegendStrip
        showPhysis={showPhysis}
        showDisplacement={showDisplacement}
        idPrefix={idPrefix}
      />
    </svg>
  );
}
