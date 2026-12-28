import type { FractureTopic } from '../types/fracture';

interface ImagingSectionProps {
  imaging: FractureTopic['imaging'];
}

export function ImagingSection({ imaging }: ImagingSectionProps) {
  return (
    <div className="space-y-6">
      {/* Hairline-divided 3-column Imaging Protocol Strip (zero nested cards) */}
      <div className="grid divide-y divide-rule border-y border-rule md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="min-w-0 py-3.5 md:pr-5">
          <div className="mb-2 text-xs font-medium text-accent">Standard views</div>
          <ul className="space-y-1.5 text-sm text-ink">
            {imaging.standardViews.map((view) => (
              <li key={view} className="leading-snug break-words">
                {view}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 py-3.5 md:px-5">
          <div className="mb-2 text-xs font-medium text-ink-2">Special views</div>
          {imaging.specialViews.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-ink">
              {imaging.specialViews.map((view) => (
                <li key={view} className="leading-snug break-words">
                  {view}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">None routinely required beyond standard views.</p>
          )}
        </div>

        <div className="min-w-0 py-3.5 md:pl-5">
          <div className="mb-2 text-xs font-medium text-ink-2">Advanced imaging (CT/MRI)</div>
          {imaging.advancedImaging.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-ink">
              {imaging.advancedImaging.map((item) => (
                <li key={item} className="leading-snug break-words">
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">Plain radiographs usually sufficient.</p>
          )}
        </div>
      </div>

      {/* Radiographic Parameters & Acceptable Limits */}
      <div className="ticks rounded-card border border-rule bg-paper-2">
        <div className="border-b border-rule px-4 py-3">
          <h4 className="text-sm font-medium text-ink">
            Radiographic parameters &amp; acceptable alignment limits
          </h4>
        </div>

        {/* Mobile Stacked List (zero horizontal overflow on 390px) */}
        <div className="divide-y divide-rule md:hidden">
          {imaging.radiographicParameters.map((param) => (
            <div key={param.name} className="space-y-2 p-4">
              <div className="text-sm font-medium text-ink break-words">{param.name}</div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="min-w-0">
                  <div className="text-muted">Normal</div>
                  <div className="num mt-0.5 font-medium text-accent break-words">
                    {param.normalValue}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-muted">Acceptable limit</div>
                  <div className="num mt-0.5 font-medium text-status-relative break-words">
                    {param.acceptableLimit}
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-ink-2 break-words">
                {param.clinicalSignificance}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Full-Width Measurement Table */}
        <div className="hidden md:block">
          <table className="w-full table-fixed border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule text-xs font-medium text-muted">
                <th className="w-[22%] px-4 py-2.5 font-medium">Parameter</th>
                <th className="w-[18%] px-4 py-2.5 font-medium">Normal</th>
                <th className="w-[22%] px-4 py-2.5 font-medium">Acceptable limit</th>
                <th className="w-[38%] px-4 py-2.5 font-medium">Clinical significance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {imaging.radiographicParameters.map((param) => (
                <tr key={param.name} className="align-top transition-colors hover:bg-paper-3/60">
                  <td className="px-4 py-3 font-medium text-ink break-words">{param.name}</td>
                  <td className="num px-4 py-3 text-xs font-medium text-accent break-words">
                    {param.normalValue}
                  </td>
                  <td className="num px-4 py-3 text-xs font-medium text-status-relative break-words">
                    {param.acceptableLimit}
                  </td>
                  <td className="px-4 py-3 text-xs leading-relaxed text-ink-2 break-words">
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
