import { Eye, Layers, ScanLine } from 'lucide-react';
import type { FractureTopic } from '../types/fracture';

interface ImagingSectionProps {
  imaging: FractureTopic['imaging'];
}

export function ImagingSection({ imaging }: ImagingSectionProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Standard Views
          </div>
          <ul className="space-y-1.5 text-sm text-[var(--text-primary)]">
            {imaging.standardViews.map((view) => (
              <li key={view} className="flex gap-2 leading-snug">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                <span>{view}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Special Views
          </div>
          {imaging.specialViews.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-[var(--text-primary)]">
              {imaging.specialViews.map((view) => (
                <li key={view} className="flex gap-2 leading-snug">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border-strong)]" />
                  <span>{view}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-[var(--text-muted)]">
              None routinely required beyond standard views.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            Advanced Imaging (CT/MRI)
          </div>
          {imaging.advancedImaging.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-[var(--text-primary)]">
              {imaging.advancedImaging.map((item) => (
                <li key={item} className="flex gap-2 leading-snug">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border-strong)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-[var(--text-muted)]">
              Plain radiographs usually sufficient.
            </p>
          )}
        </div>
      </div>

      {/* Radiographic Parameters Table */}
      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)]">
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-4 py-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Radiographic Parameters &amp; Acceptable Alignment Limits
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[580px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-4 py-2.5">Parameter</th>
                <th className="px-4 py-2.5">Normal</th>
                <th className="px-4 py-2.5">Acceptable Limit</th>
                <th className="px-4 py-2.5">Clinical Significance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {imaging.radiographicParameters.map((param) => (
                <tr key={param.name} className="align-top transition-colors hover:bg-[var(--bg-surface-muted)]/40">
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    {param.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[var(--accent-primary)]">
                    {param.normalValue}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--status-relative)]">
                    {param.acceptableLimit}
                  </td>
                  <td className="px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {param.clinicalSignificance}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
