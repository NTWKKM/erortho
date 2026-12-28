import { AlertTriangle, Bandage, CheckCircle2, Scissors, ShieldCheck, Wrench } from 'lucide-react';
import type { FractureTopic } from '../types/fracture';

interface ManagementSectionProps {
  indications: FractureTopic['indications'];
  management: FractureTopic['management'];
}

export function ManagementSection({ indications, management }: ManagementSectionProps) {
  return (
    <div className="space-y-6">
      {/* Side-by-side Indications */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--status-nonop)]/30 bg-[var(--status-nonop-bg)]/45 p-4">
          <div className="mb-2.5 flex items-center gap-2 text-[var(--status-nonop)]">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              Non-Operative Indications
            </h4>
          </div>
          <ul className="space-y-1.5 text-sm text-[var(--text-primary)]">
            {indications.nonOperative.map((item) => (
              <li key={item} className="flex gap-2 leading-snug">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-nonop)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--status-op)]/30 bg-[var(--status-op-bg)]/45 p-4">
          <div className="mb-2.5 flex items-center gap-2 text-[var(--status-op)]">
            <Scissors className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              Operative Indications
            </h4>
          </div>

          <div className="space-y-3">
            <div>
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--status-op)]">
                Absolute
              </div>
              <ul className="space-y-1 text-sm text-[var(--text-primary)]">
                {indications.operativeAbsolute.map((item) => (
                  <li key={item} className="flex gap-2 leading-snug">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-op)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--status-relative)]">
                Relative
              </div>
              <ul className="space-y-1 text-sm text-[var(--text-primary)]">
                {indications.operativeRelative.map((item) => (
                  <li key={item} className="flex gap-2 leading-snug">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-relative)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Step-by-Step Protocol Blocks */}
      <div className="grid gap-4 md:grid-cols-2">
        <ProtocolCard
          step="1"
          title="Initial ER Stabilization"
          icon={<Bandage className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />}
          items={management.erInitial}
        />
        <ProtocolCard
          step="2"
          title="Definitive Non-Operative Protocol"
          icon={<ShieldCheck className="h-4 w-4 text-[var(--status-nonop)]" aria-hidden="true" />}
          items={management.nonOperativeProtocol}
        />
        <ProtocolCard
          step="3"
          title="Definitive Operative Options"
          icon={<Wrench className="h-4 w-4 text-[var(--status-op)]" aria-hidden="true" />}
          items={management.operativeOptions}
        />
        <ProtocolCard
          step="4"
          title="Key Complications to Watch"
          icon={<AlertTriangle className="h-4 w-4 text-[var(--status-relative)]" aria-hidden="true" />}
          items={management.complications}
        />
      </div>
    </div>
  );
}

interface ProtocolCardProps {
  step: string;
  title: string;
  icon: React.ReactNode;
  items: string[];
}

function ProtocolCard({ step, title, icon, items }: ProtocolCardProps) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-muted)] text-[11px] font-bold text-[var(--text-secondary)]">
          {step}
        </span>
        {icon}
        <h4 className="text-sm font-bold text-[var(--text-primary)]">{title}</h4>
      </div>
      <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
        {items.map((item) => (
          <li key={item} className="flex gap-2 leading-snug">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border-strong)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
