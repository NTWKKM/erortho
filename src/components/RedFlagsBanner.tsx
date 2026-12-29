import type { FractureTopic } from '../types/fracture';

interface RedFlagsBannerProps {
  redFlags: FractureTopic['redFlags'];
}

export function RedFlagsBanner({ redFlags }: RedFlagsBannerProps) {
  return (
    <section
      aria-label="ER Red Flags and Neurovascular Exam"
      className="border-b border-rule py-3"
    >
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

        <div className="min-w-0 md:border-l md:border-rule md:pl-5">
          <div className="mb-1.5 text-xs font-medium text-muted">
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
        <p className="mt-3 border-t border-rule pt-2.5 text-xs leading-relaxed text-ink-2">
          <span className="font-medium text-status-alert">Open fracture note: </span>
          {redFlags.openFxNote}
        </p>
      )}
    </section>
  );
}
