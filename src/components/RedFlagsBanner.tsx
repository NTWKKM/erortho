import { useState } from 'react';
import { AlertOctagon, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import type { FractureTopic } from '../types/fracture';

interface RedFlagsBannerProps {
  redFlags: FractureTopic['redFlags'];
}

const COMPARTMENT_STYLES: Record<
  FractureTopic['redFlags']['compartmentRisk'],
  { label: string; className: string }
> = {
  low: {
    label: 'Low compartment risk',
    className: 'border-status-nonop/35 bg-status-nonop-bg text-status-nonop',
  },
  moderate: {
    label: 'Moderate compartment risk',
    className: 'border-status-relative/35 bg-status-relative-bg text-status-relative',
  },
  high: {
    label: 'High compartment risk',
    className: 'border-status-op/40 bg-status-op-bg text-status-op',
  },
};

export function RedFlagsBanner({ redFlags }: RedFlagsBannerProps) {
  const [expanded, setExpanded] = useState(false);
  const risk = COMPARTMENT_STYLES[redFlags.compartmentRisk];
  const totalItems = redFlags.urgentConsult.length + redFlags.neurovascularExam.length;

  return (
    <section
      aria-label="ER Red Flags and Neurovascular Exam"
      className="rounded-card border border-status-alert/35 bg-status-alert-bg px-4 py-3"
    >
      {/* Compact single-strip summary visible above the fold */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
          <div className="flex shrink-0 items-center gap-1.5 text-status-alert">
            <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="whitespace-nowrap text-sm font-medium text-ink">
              ER red flags &amp; neurovascular exam
            </h3>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-control border px-2 py-0.5 text-xs font-medium ${risk.className}`}
          >
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{risk.label}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-control border border-rule-2 bg-paper-2 px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-status-alert hover:text-status-alert"
        >
          <span>{expanded ? 'Hide checklist' : `Full checklist (${totalItems})`}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Top urgent consult trigger preview when collapsed */}
      {!expanded && redFlags.urgentConsult[0] && (
        <p className="mt-2 truncate text-xs text-ink-2">
          <span className="font-medium text-status-alert">Primary STAT trigger: </span>
          {redFlags.urgentConsult[0]}
        </p>
      )}

      {/* Full expanded 2-column checklist */}
      {expanded && (
        <div className="mt-3 space-y-3 border-t border-status-alert/20 pt-3">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="min-w-0">
              <div className="mb-1.5 text-xs font-medium text-status-alert">
                Urgent ortho consult criteria
              </div>
              <ul className="space-y-1.5 text-sm text-ink">
                {redFlags.urgentConsult.map((item) => (
                  <li key={item} className="leading-snug break-words">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 md:border-l md:border-status-alert/20 md:pl-5">
              <div className="mb-1.5 text-xs font-medium text-ink-2">
                Neurovascular exam checklist
              </div>
              <ul className="space-y-1.5 text-sm text-ink">
                {redFlags.neurovascularExam.map((item) => (
                  <li key={item} className="leading-snug break-words">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {redFlags.openFxNote && (
            <p className="border-t border-status-alert/20 pt-2.5 text-xs leading-relaxed text-ink">
              <span className="font-medium text-status-alert">Open fracture note: </span>
              {redFlags.openFxNote}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
