import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  PenLine,
  MapPin,
  Calendar,
  Plus,
  X,
  Users,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { CompanyMark } from '../components/BrandMark.jsx';
import { DataConfidenceBadge, EmailConfidenceBadge } from '../components/ConfidenceBadge.jsx';
import { MatchBreakdown } from '../components/MatchBreakdown.jsx';

export default function CompanyDetailPage() {
  const { slug } = useParams();
  const { notify } = useWorkspace();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAddFounder, setShowAddFounder] = useState(false);
  const [founderForm, setFounderForm] = useState({
    name: '',
    role: '',
    background: '',
    publicProfileUrl: '',
    publicEmail: '',
  });
  const [savingFounder, setSavingFounder] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getCompany(slug);
      setData(res);
    } catch (err) {
      setError(err.message || 'Could not load company details.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSave = async () => {
    if (!data?.company) return;
    try {
      if (data.company.isSaved) {
        await api.unsaveCompany(data.company._id);
        setData({ ...data, company: { ...data.company, isSaved: false } });
        notify(`Removed ${data.company.name} from saved startups.`, 'info');
      } else {
        await api.saveCompany(data.company._id);
        setData({ ...data, company: { ...data.company, isSaved: true } });
        notify(`Saved ${data.company.name} to shortlist.`);
      }
    } catch (err) {
      notify(err.message || 'Could not update saved state.', 'error');
    }
  };

  const handleAddFounder = async (e) => {
    e.preventDefault();
    try {
      setSavingFounder(true);
      await api.addFounder({
        companyId: data.company._id,
        ...founderForm,
      });
      notify(`Added ${founderForm.name} to ${data.company.name}.`);
      setShowAddFounder(false);
      setFounderForm({ name: '', role: '', background: '', publicProfileUrl: '', publicEmail: '' });
      load();
    } catch (err) {
      notify(err.message || 'Failed to add founder.', 'error');
    } finally {
      setSavingFounder(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-32 animate-pulse rounded bg-[#EAE8E0]" />
        <div className="h-48 animate-pulse rounded-xl bg-[#EAE8E0]" />
      </div>
    );
  }

  if (error || !data?.company) {
    return (
      <div className="rounded-xl border border-[#F2CFC7] bg-white p-6">
        <p className="text-sm font-semibold text-[#8B2E1E]">{error || 'Company not found.'}</p>
        <Link to="/discover" className="mt-3 inline-block text-xs text-[#0D6E6E] hover:underline">
          Back to Discover
        </Link>
      </div>
    );
  }

  const { company, founders, match, whyReachOut } = data;

  return (
    <div className="space-y-6">
      <Link
        to="/discover"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5D6A] hover:text-[#141619]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Discover</span>
      </Link>

      {/* Header */}
      <div className="rounded-xl border border-[#E6E4DD] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <CompanyMark name={company.name} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-[#141619]">
                  {company.name}
                </h1>
                <DataConfidenceBadge level={company.confidenceLevel} />
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#373B47]">
                {company.shortDescription}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5A5D6A]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {company.headquarters}
                </span>
                <span>Sector: {company.sector}</span>
                {company.foundedYear && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Founded {company.foundedYear}
                  </span>
                )}
                {company.fundingStage && <span>Stage: {company.fundingStage}</span>}
                <span className="font-mono text-[11px]">
                  Researched: {company.lastResearchedDate}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-3.5 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
            >
              <span>Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={toggleSave}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                company.isSaved
                  ? 'border-[#0D6E6E] bg-[#E8F3F1] text-[#0D6E6E]'
                  : 'border-[#DCD9D0] bg-white text-[#2C303A] hover:bg-[#F3F2EE]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={company.isSaved ? 'currentColor' : 'none'} />
              <span>{company.isSaved ? 'Saved' : 'Save startup'}</span>
            </button>
            {founders?.[0] && (
              <Link
                to={`/compose?companyId=${company._id}&founderId=${founders[0]._id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
              >
                <PenLine className="h-3.5 w-3.5" />
                <span>Compose email</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          {/* Why Reach Out */}
          {whyReachOut && (
            <section className="rounded-xl border border-[#C6E0DC] bg-[#F4FAF9] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
                Why reach out?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#141619]">{whyReachOut.summary}</p>
              <div className="mt-3 grid gap-2 text-[11px] text-[#374B4B] sm:grid-cols-3">
                <div className="rounded-lg bg-white/80 p-2.5">
                  <span className="block font-semibold text-[#0D6E6E]">Your anchor</span>
                  <span className="mt-0.5 block">{whyReachOut.candidateAnchor}</span>
                </div>
                <div className="rounded-lg bg-white/80 p-2.5">
                  <span className="block font-semibold text-[#0D6E6E]">Startup work</span>
                  <span className="mt-0.5 block">{whyReachOut.companyAnchor}</span>
                </div>
                <div className="rounded-lg bg-white/80 p-2.5">
                  <span className="block font-semibold text-[#0D6E6E]">Target person</span>
                  <span className="mt-0.5 block">{whyReachOut.founderAnchor}</span>
                </div>
              </div>
            </section>
          )}

          {/* Products & Technical Signals */}
          <section className="rounded-xl border border-[#E6E4DD] bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#141619]">
              Products, Engineering Signals & Hiring Context
            </h2>

            {company.products?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-[#666A75]">Key products</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {company.products.map((prod) => (
                    <span
                      key={prod}
                      className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#141619]"
                    >
                      {prod}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {company.techSignals?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-[#666A75]">Recorded engineering signals</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {company.techSignals.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-[#EEF2F7] px-2.5 py-1 font-mono text-[11px] font-medium text-[#284B7A]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-lg border border-[#ECEAE2] bg-[#FAF9F6] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#2C303A]">Hiring signal</span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                    company.hiringVerified
                      ? 'bg-[#E8F3F1] text-[#0D6E6E]'
                      : 'bg-[#F8F3E6] text-[#85580A]'
                  }`}
                >
                  {company.hiringVerified
                    ? 'Verified public careers portal'
                    : 'Secondary / unverified hiring signal'}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[#4A4E59]">{company.hiringSignals}</p>
              {company.careersUrl && (
                <a
                  href={company.careersUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-medium text-[#0D6E6E] hover:underline"
                >
                  <span>Visit careers / company page</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </section>

          {/* Founders */}
          <section className="rounded-xl border border-[#E6E4DD] bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#ECEAE2] pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0D6E6E]" />
                <h2 className="text-sm font-semibold text-[#141619]">
                  Founders & Leadership ({founders.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFounder(true)}
                className="inline-flex items-center gap-1 rounded-md border border-[#DCD9D0] px-2.5 py-1 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add founder</span>
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {founders.map((f) => (
                <div
                  key={f._id}
                  className="rounded-xl border border-[#ECEAE2] bg-[#FAF9F6] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/founders/${f.slug}`}
                        className="text-sm font-semibold text-[#141619] hover:text-[#0D6E6E] hover:underline"
                      >
                        {f.name}
                      </Link>
                      <p className="text-xs font-medium text-[#0D6E6E]">{f.role}</p>
                    </div>
                    <EmailConfidenceBadge status={f.emailStatus} />
                  </div>
                  {f.background && (
                    <p className="mt-2 text-xs leading-relaxed text-[#373B47]">{f.background}</p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E4DD]">
                    <span className="text-[11px] text-[#666A75]">{f.emailConfidenceNotes}</span>
                    <div className="flex gap-2">
                      <Link
                        to={`/founders/${f.slug}`}
                        className="rounded-md border border-[#DCD9D0] bg-white px-2.5 py-1 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
                      >
                        Founder research
                      </Link>
                      <Link
                        to={`/compose?companyId=${company._id}&founderId=${f._id}`}
                        className="inline-flex items-center gap-1 rounded-md bg-[#0D6E6E] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#0A5757]"
                      >
                        <PenLine className="h-3 w-3" />
                        <span>Draft email</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Source Evidence */}
          <section className="rounded-xl border border-[#E6E4DD] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#141619]">Research Sources & Notes</h2>
            {company.confidenceNotes && (
              <p className="mt-1.5 text-xs text-[#5A5D6A]">{company.confidenceNotes}</p>
            )}
            <ul className="mt-3 space-y-2">
              {(company.sourceUrls || []).map((s, idx) => (
                <li key={idx}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E6E] hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{s.label}: {s.url}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Match Breakdown */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-5">
            <MatchBreakdown match={match} />
          </div>
        </aside>
      </div>

      {/* Add Founder Modal */}
      {showAddFounder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E6E4DD] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-3">
              <h2 className="text-base font-semibold">Add Founder to {company.name}</h2>
              <button
                type="button"
                onClick={() => setShowAddFounder(false)}
                className="rounded p-1 text-[#666A75]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddFounder} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-medium text-[#2C303A]">Founder name *</label>
                <input
                  required
                  type="text"
                  value={founderForm.name}
                  onChange={(e) => setFounderForm({ ...founderForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-medium text-[#2C303A]">Role / Title *</label>
                <input
                  required
                  type="text"
                  value={founderForm.role}
                  onChange={(e) => setFounderForm({ ...founderForm, role: e.target.value })}
                  placeholder="Co-founder & CTO"
                  className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-medium text-[#2C303A]">Public background</label>
                <textarea
                  rows={2}
                  value={founderForm.background}
                  onChange={(e) => setFounderForm({ ...founderForm, background: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-medium text-[#2C303A]">
                  Publicly listed email (optional)
                </label>
                <input
                  type="email"
                  value={founderForm.publicEmail}
                  onChange={(e) => setFounderForm({ ...founderForm, publicEmail: e.target.value })}
                  placeholder="Only enter if publicly listed"
                  className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddFounder(false)}
                  className="rounded-lg border border-[#DCD9D0] px-3.5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFounder}
                  className="rounded-lg bg-[#0D6E6E] px-4 py-2 font-medium text-white"
                >
                  {savingFounder ? 'Saving...' : 'Save founder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
