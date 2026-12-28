import { AlertOctagon, ShieldAlert, Stethoscope } from 'lucide-react';
import type { FractureTopic } from '../types/fracture';

interface RedFlagsBannerProps {
  redFlags: FractureTopic['redFlags'];
}

const COMPARTMENT_STYLES: Record<
  FractureTopic['redFlags']['compartmentRisk'],
  { label: string; className: string }
> = {
  low: {
    label: 'LOW COMPARTMENT RISK',
    className:
      'border-[var(--status-nonop)]/30 bg-[var(--status-nonop-bg)] text-[var(--status-nonop)]',
  },
  moderate: {
    label: 'MODERATE COMPARTMENT RISK',
    className:
      'border-[var(--status-relative)]/30 bg-[var(--status-relative-bg)] text-[var(--status-relative)]',
  },
  high: {
    label: 'HIGH COMPARTMENT RISK',
    className:
      'border-[var(--status-op)]/40 bg-[var(--status-op-bg)] text-[var(--status-op)]',
  },
};

export function RedFlagsBanner({ redFlags }: RedFlagsBannerProps) {
  const risk = COMPARTMENT_STYLES[redFlags.compartmentRisk];

  return (
    <section
      aria-label="ER Red Flags and Neurovascular Exam"
      className="rounded-xl border border-[var(--status-alert)]/30 bg-[var(--status-alert-bg)] p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[var(--status-alert)]">
          <AlertOctagon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-bold uppercase tracking-wide">
            ER Red Flags &amp; Neurovascular Exam
          </h3>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${risk.className}`}
        >
          {risk.label}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            <ShieldAlert className="h-3.5 w-3.5 text-[var(--status-alert)]" aria-hidden="true" />
            Urgent Ortho Consult Criteria
          </div>
          <ul className="space-y-1 text-sm text-[var(--text-primary)]">
            {redFlags.urgentConsult.map((item) => (
              <li key={item} className="flex gap-2 leading-snug">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-alert)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            <Stethoscope className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            Neurovascular Exam Checklist
          </div>
          <ul className="space-y-1 text-sm text-[var(--text-primary)]">
            {redFlags.neurovascularExam.map((item) => (
              <li key={item} className="flex gap-2 leading-snug">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {redFlags.openFxNote && (
        <div className="mt-3 rounded-lg border border-[var(--status-alert)]/25 bg-[var(--bg-surface)]/80 px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)]">
          <span className="font-bold text-[var(--status-alert)]">Open Fracture Note: </span>
          {redFlags.openFxNote}
        </div>
      )}
    </section>
  );
}
