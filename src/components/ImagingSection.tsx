import { useState } from 'react';
import type { FractureTopic } from '../types/fracture';

interface ImagingSectionProps {
  imaging: FractureTopic['imaging'];
}

export function ImagingSection({ imaging }: ImagingSectionProps) {
  const [showNotes, setShowNotes] = useState(false);

  return (
    <div className="space-y-3">
      {/* Hairline-divided 3-column Imaging Protocol Strip */}
      <div className="grid divide-y divide-rule border-b border-rule md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="min-w-0 py-2 md:pr-4">
          <div className="mb-1 text-xs font-medium text-accent">Standard views</div>
          <ul className="space-y-0.5 text-sm text-ink">
            {imaging.standardViews.map((view) => (
              <li key={view} className="leading-snug break-words">
                {view}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 py-2 md:px-4">
          <div className="mb-1 text-xs font-medium text-muted">Special views</div>
          {imaging.specialViews.length > 0 ? (
            <ul className="space-y-0.5 text-sm text-ink">
              {imaging.specialViews.map((view) => (
                <li key={view} className="leading-snug break-words">
                  {view}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">None routinely required.</p>
          )}
        </div>

        <div className="min-w-0 py-2 md:pl-4">
          <div className="mb-1 text-xs font-medium text-muted">CT / MRI</div>
          {imaging.advancedImaging.length > 0 ? (
            <ul className="space-y-0.5 text-sm text-ink">
              {imaging.advancedImaging.map((item) => (
                <li key={item} className="leading-snug break-words">
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">Plain films usually sufficient.</p>
          )}
        </div>
      </div>

      {/* Radiographic Parameters & Acceptable Limits */}
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-rule pb-1.5">
          <h4 className="text-xs font-medium text-ink">
            Radiographic parameters
          </h4>
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            aria-pressed={showNotes}
            className={`shrink-0 whitespace-nowrap rounded-control border px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              showNotes
                ? 'border-accent/50 bg-accent-soft text-accent'
                : 'border-rule bg-paper text-muted hover:text-ink'
            }`}
          >
            {showNotes ? 'Hide notes' : 'Notes'}
          </button>
        </div>

        {/* Mobile Stacked List */}
        <div className="divide-y divide-rule md:hidden">
          {imaging.radiographicParameters.map((param) => (
            <div key={param.name} className="space-y-1 py-2">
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
              {showNotes && (
                <p className="text-xs leading-relaxed text-ink-2 break-words">
                  {param.clinicalSignificance}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Desktop Minimal Measurement Table */}
        <div className="hidden md:block">
          <table className="w-full table-fixed border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule text-xs font-medium text-muted">
                <th className={`${showNotes ? 'w-[24%]' : 'w-[40%]'} py-1.5 pr-4 font-medium`}>
                  Parameter
                </th>
                <th className={`${showNotes ? 'w-[18%]' : 'w-[28%]'} px-4 py-1.5 font-medium`}>
                  Normal
                </th>
                <th className={`${showNotes ? 'w-[22%]' : 'w-[32%]'} py-1.5 pl-4 font-medium`}>
                  Acceptable limit
                </th>
                {showNotes && (
                  <th className="w-[36%] py-1.5 pl-4 font-medium">Clinical significance</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {imaging.radiographicParameters.map((param) => (
                <tr key={param.name} className="align-top transition-colors hover:bg-paper-3/40">
                  <td className="py-1.5 pr-4 font-medium text-ink break-words">{param.name}</td>
                  <td className="num px-4 py-1.5 text-xs font-medium text-accent break-words">
                    {param.normalValue}
                  </td>
                  <td className="num py-1.5 pl-4 text-xs font-medium text-status-relative break-words">
                    {param.acceptableLimit}
                  </td>
                  {showNotes && (
                    <td className="py-1.5 pl-4 text-xs leading-relaxed text-ink-2 break-words">
                      {param.clinicalSignificance}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
