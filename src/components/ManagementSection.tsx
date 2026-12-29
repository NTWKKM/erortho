import type { FractureTopic } from '../types/fracture';

interface ManagementSectionProps {
  indications: FractureTopic['indications'];
  management: FractureTopic['management'];
}

export function ManagementSection({ indications, management }: ManagementSectionProps) {
  return (
    <div className="space-y-3">
      {/* Side-by-side Indications (flat hairline split, left accent rule only) */}
      <div className="grid gap-4 border-b border-rule pb-3 lg:grid-cols-2">
        <section className="min-w-0 border-l-2 border-status-nonop pl-3">
          <h4 className="mb-1.5 text-xs font-medium text-status-nonop">
            Non-operative indications
          </h4>
          <ul className="space-y-1 text-sm text-ink">
            {indications.nonOperative.map((item) => (
              <li key={item} className="leading-snug break-words">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="min-w-0 border-l-2 border-status-op pl-3">
          <h4 className="mb-1.5 text-xs font-medium text-status-op">Operative indications</h4>

          <div className="space-y-2">
            <div>
              <div className="mb-0.5 text-xs font-medium text-muted">Absolute</div>
              <ul className="space-y-1 text-sm text-ink">
                {indications.operativeAbsolute.map((item) => (
                  <li key={item} className="leading-snug break-words">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-rule pt-2">
              <div className="mb-0.5 text-xs font-medium text-status-relative">Relative</div>
              <ul className="space-y-1 text-sm text-ink">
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

      {/* Hairline 2x2 Clinical Protocol Grid */}
      <div className="grid divide-y divide-rule md:grid-cols-2 md:divide-y-0">
        <ProtocolBlock
          step="01"
          title="ER initial"
          items={management.erInitial}
          borderClass="md:border-r md:border-b border-rule md:pr-4"
        />
        <ProtocolBlock
          step="02"
          title="Non-operative"
          items={management.nonOperativeProtocol}
          borderClass="md:border-b border-rule md:pl-4"
        />
        <ProtocolBlock
          step="03"
          title="Operative"
          items={management.operativeOptions}
          borderClass="md:border-r border-rule md:pr-4"
        />
        <ProtocolBlock
          step="04"
          title="Complications"
          items={management.complications}
          borderClass="md:pl-4"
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
    <section className={`min-w-0 py-2.5 ${borderClass}`}>
      <div className="mb-1.5 flex items-baseline gap-2">
        <span className="num text-xs font-medium text-muted">{step}</span>
        <h4 className="text-sm font-medium text-ink">{title}</h4>
      </div>
      <ul className="space-y-1 text-sm text-ink-2">
        {items.map((item) => (
          <li key={item} className="leading-snug break-words">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
