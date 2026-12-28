import type { FractureTopic } from '../types/fracture';

interface ManagementSectionProps {
  indications: FractureTopic['indications'];
  management: FractureTopic['management'];
}

export function ManagementSection({ indications, management }: ManagementSectionProps) {
  return (
    <div className="space-y-6">
      {/* Side-by-side Indications (flat hairline split) */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-card border border-status-nonop/35 bg-status-nonop-bg p-4">
          <h4 className="mb-3 text-sm font-medium text-status-nonop">
            Non-operative indications
          </h4>
          <ul className="space-y-2 text-sm text-ink">
            {indications.nonOperative.map((item) => (
              <li key={item} className="leading-snug break-words">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border border-status-op/35 bg-status-op-bg p-4">
          <h4 className="mb-3 text-sm font-medium text-status-op">Operative indications</h4>

          <div className="space-y-3.5">
            <div>
              <div className="mb-1.5 text-xs font-medium text-status-op">Absolute</div>
              <ul className="space-y-1.5 text-sm text-ink">
                {indications.operativeAbsolute.map((item) => (
                  <li key={item} className="leading-snug break-words">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-status-op/20 pt-3">
              <div className="mb-1.5 text-xs font-medium text-status-relative">Relative</div>
              <ul className="space-y-1.5 text-sm text-ink">
                {indications.operativeRelative.map((item) => (
                  <li key={item} className="leading-snug break-words">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Step-by-Step Clinical Protocol Grid */}
      <div className="grid divide-y divide-rule rounded-card border border-rule bg-paper-2 md:grid-cols-2 md:divide-y-0">
        <ProtocolBlock
          step="01"
          title="Initial ER stabilization"
          items={management.erInitial}
          borderClass="md:border-r md:border-b border-rule"
        />
        <ProtocolBlock
          step="02"
          title="Definitive non-operative protocol"
          items={management.nonOperativeProtocol}
          borderClass="md:border-b border-rule"
        />
        <ProtocolBlock
          step="03"
          title="Definitive operative options"
          items={management.operativeOptions}
          borderClass="md:border-r border-rule"
        />
        <ProtocolBlock
          step="04"
          title="Key complications to watch"
          items={management.complications}
          borderClass=""
        />
      </div>
    </div>
  );
}

interface ProtocolBlockProps {
  step: string;
  title: string;
  items: string[];
  borderClass: string;
}

function ProtocolBlock({ step, title, items, borderClass }: ProtocolBlockProps) {
  return (
    <section className={`min-w-0 p-4 sm:p-5 ${borderClass}`}>
      <div className="mb-3 flex items-baseline gap-2.5">
        <span className="num text-xs font-medium text-muted">{step}</span>
        <h4 className="text-sm font-medium text-ink">{title}</h4>
      </div>
      <ul className="space-y-2 text-sm text-ink-2">
        {items.map((item) => (
          <li key={item} className="leading-snug break-words">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
