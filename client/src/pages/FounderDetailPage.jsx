import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, PenLine, ShieldCheck, Globe } from 'lucide-react';
import { api } from '../lib/api.js';
import { DataConfidenceBadge, EmailConfidenceBadge } from '../components/ConfidenceBadge.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';

export default function FounderDetailPage() {
  const { id } = useParams();
  const { notify } = useWorkspace();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mxResult, setMxResult] = useState(null);
  const [checkingMx, setCheckingMx] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await api.getFounder(id);
        if (active) setData(res);
      } catch (err) {
        notify(err.message || 'Failed to load founder.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, notify]);

  const handleCheckMx = async () => {
    if (!data?.founder) return;
    try {
      setCheckingMx(true);
      const res = await api.checkFounderDomain(data.founder._id);
      setMxResult(res);
    } catch (err) {
      notify(err.message || 'Domain MX check failed.', 'error');
    } finally {
      setCheckingMx(false);
    }
  };

  if (loading) {
    return <div className="h-52 animate-pulse rounded-xl bg-[#EAE8E0]" />;
  }

  if (!data?.founder) {
    return (
      <div className="rounded-xl border border-[#E6E4DD] bg-white p-6 text-sm">
        Founder record not found.{' '}
        <Link to="/discover" className="text-[#0D6E6E] underline">
          Return to Discover
        </Link>
      </div>
    );
  }

  const { founder, company, otherFounders, whyReachOut } = data;

  return (
    <div className="space-y-6">
      {company && (
        <Link
          to={`/companies/${company.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5D6A] hover:text-[#141619]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {company.name}</span>
        </Link>
      )}

      <div className="rounded-xl border border-[#E6E4DD] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold text-[#141619]">{founder.name}</h1>
              <DataConfidenceBadge level={founder.confidenceLevel} />
            </div>
            <p className="mt-1 text-sm font-medium text-[#0D6E6E]">
              {founder.role} {company ? `at ${company.name}` : ''}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#787C87]">
              Last researched: {founder.lastResearchedDate}
            </p>
          </div>

          {company && (
            <Link
              to={`/compose?companyId=${company._id}&founderId=${founder._id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Draft email to {founder.name.split(' ')[0]}</span>
            </Link>
          )}
        </div>

        <div className="mt-5 grid gap-6 border-t border-[#ECEAE2] pt-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#666A75]">
                Verified Background
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2C303A]">
                {founder.background || 'No verified public biography recorded beyond company role.'}
              </p>
            </div>
            {founder.publicInfo && (
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#666A75]">
                  Focus & Public Context
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2C303A]">
                  {founder.publicInfo}
                </p>
              </div>
            )}
            {whyReachOut && (
              <div className="rounded-lg border border-[#C6E0DC] bg-[#F4FAF9] p-3.5">
                <p className="text-xs font-semibold text-[#0D6E6E]">Conversation Context</p>
                <p className="mt-1 text-xs leading-relaxed text-[#1F3A3A]">{whyReachOut.summary}</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {/* Contact & Verification Transparency */}
            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#141619]">
                  Contact & Email Confidence
                </span>
                <EmailConfidenceBadge status={founder.emailStatus} />
              </div>

              <div className="text-xs text-[#373B47]">
                <p>
                  <span className="font-medium text-[#666A75]">Public email: </span>
                  <span className="font-mono">
                    {founder.publicEmail || 'Unavailable (not publicly listed)'}
                  </span>
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#5A5D6A]">
                  {founder.emailConfidenceNotes}
                </p>
              </div>

              <div className="border-t border-[#E6E4DD] pt-3">
                <button
                  type="button"
                  onClick={handleCheckMx}
                  disabled={checkingMx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-3 py-1.5 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE] disabled:opacity-50"
                >
                  <Globe className="h-3.5 w-3.5 text-[#0D6E6E]" />
                  <span>
                    {checkingMx
                      ? 'Checking DNS MX...'
                      : `Verify company domain MX (${company?.domain || 'domain'})`}
                  </span>
                </button>

                {mxResult && (
                  <div className="mt-3 rounded-lg border border-[#D2DCE9] bg-white p-3 text-[11px] text-[#233F63]">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>
                        {mxResult.statusLabel} — {mxResult.domain}
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed">{mxResult.explanation}</p>
                    {mxResult.mxRecords?.length > 0 && (
                      <p className="mt-1 font-mono text-[10px] text-[#5A5D6A]">
                        MX: {mxResult.mxRecords.join(', ')}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sources */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#666A75]">
                Research Sources & Links
              </h2>
              <ul className="mt-2 space-y-1.5">
                {founder.publicProfileUrl && (
                  <li>
                    <a
                      href={founder.publicProfileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E6E] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Public reference profile: {founder.publicProfileUrl}</span>
                    </a>
                  </li>
                )}
                {(founder.sourceUrls || []).map((s, idx) => (
                  <li key={idx}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E6E] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>
                        {s.label}: {s.url}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {otherFounders?.length > 0 && (
              <div className="border-t border-[#ECEAE2] pt-3">
                <p className="text-xs font-medium text-[#666A75]">Co-founders at {company?.name}</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {otherFounders.map((of) => (
                    <Link
                      key={of._id}
                      to={`/founders/${of.slug}`}
                      className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#2C303A] hover:border-[#0D6E6E]"
                    >
                      {of.name} · {of.role}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
