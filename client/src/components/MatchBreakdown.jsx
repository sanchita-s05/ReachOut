import { Check, AlertTriangle } from 'lucide-react';

const FACTOR_LABELS = [
  { key: 'skills', label: 'Skills alignment', weight: '30%' },
  { key: 'projectsExperience', label: 'Projects & experience', weight: '25%' },
  { key: 'role', label: 'Career role alignment', weight: '20%' },
  { key: 'sector', label: 'Sector interest', weight: '15%' },
  { key: 'location', label: 'Location preference', weight: '10%' },
];

export function MatchBreakdown({ match }) {
  if (!match) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E6E4DD] pb-3">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-[#666A75]">
            Overall Match Score
          </span>
          <div className="mt-0.5 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl font-semibold tabular-nums text-[#141619]">
              {match.overallScore}
            </span>
            <span className="text-sm text-[#666A75]">/ 100</span>
            <span className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 text-xs font-medium text-[#4A4E59]">
              {match.confidenceTier} confidence
            </span>
          </div>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[#2C303A]">{match.explanation}</p>

      <div className="space-y-2.5">
        {FACTOR_LABELS.map(({ key, label, weight }) => {
          const factor = match.factors?.[key] || { score: 0 };
          return (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-[#373B47]">
                  {label} <span className="text-[#787C87]">({weight})</span>
                </span>
                <span className="font-mono tabular-nums text-[#141619]">{factor.score}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE2]">
                <div
                  className="h-full rounded-full bg-[#0D6E6E] transition-all duration-300"
                  style={{ width: `${factor.score}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {match.positiveSignals?.length > 0 && (
        <div className="rounded-lg border border-[#D4E6E3] bg-[#F4FAF9] p-3">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#0D6E6E]">
            Supporting signals
          </p>
          <ul className="space-y-1">
            {match.positiveSignals.map((sig, i) => (
              <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-[#1F3A3A]">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D6E6E]" />
                <span>{sig}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {match.missingInformation?.length > 0 && (
        <div className="rounded-lg border border-[#EAE2CF] bg-[#FCF9F2] p-3">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#85580A]">
            Gaps & missing information
          </p>
          <ul className="space-y-1">
            {match.missingInformation.map((gap, i) => (
              <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-[#5E471A]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
