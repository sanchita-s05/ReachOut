import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Bookmark,
  ExternalLink,
  PenLine,
  Plus,
  X,
  MapPin,
  Layers,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { CompanyMark } from '../components/BrandMark.jsx';
import { DataConfidenceBadge } from '../components/ConfidenceBadge.jsx';

export default function DiscoverPage({ savedOnlyDefault = false }) {
  const { notify, profile } = useWorkspace();
  const [companies, setCompanies] = useState([]);
  const [facets, setFacets] = useState({ sectors: [], locations: [], stages: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('All');
  const [location, setLocation] = useState('All');
  const [stage, setStage] = useState('All');
  const [sort, setSort] = useState('match');
  const [savedOnly, setSavedOnly] = useState(savedOnlyDefault);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: '',
    shortDescription: '',
    website: '',
    sector: 'AI & Machine Learning',
    headquarters: 'Bengaluru',
    fundingStage: 'Seed',
    techSignalsText: '',
    sourceUrl: '',
  });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setSavedOnly(savedOnlyDefault);
  }, [savedOnlyDefault]);

  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getCompanies({
        search,
        sector,
        location,
        stage,
        sort,
        savedOnly: savedOnly ? 'true' : '',
      });
      setCompanies(res.companies || []);
      if (res.facets) setFacets(res.facets);
    } catch (err) {
      setError(err.message || 'Failed to load startups.');
    } finally {
      setLoading(false);
    }
  }, [search, sector, location, stage, sort, savedOnly]);

  useEffect(() => {
    const timer = setTimeout(fetchCompanies, 180);
    return () => clearTimeout(timer);
  }, [fetchCompanies]);

  const toggleSave = async (company) => {
    try {
      if (company.isSaved) {
        await api.unsaveCompany(company._id);
        setCompanies((prev) =>
          prev
            .map((c) => (c._id === company._id ? { ...c, isSaved: false } : c))
            .filter((c) => !(savedOnly && c._id === company._id))
        );
        notify(`Removed ${company.name} from saved startups.`, 'info');
      } else {
        await api.saveCompany(company._id);
        setCompanies((prev) =>
          prev.map((c) => (c._id === company._id ? { ...c, isSaved: true } : c))
        );
        notify(`Saved ${company.name} to your shortlist.`);
      }
    } catch (err) {
      notify(err.message || 'Could not update saved state.', 'error');
    }
  };

  const handleAddCompany = async (e) => {
    e.preventDefault();
    try {
      setAdding(true);
      await api.addCompany({
        ...newCompany,
        techSignals: newCompany.techSignalsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      notify(`Added ${newCompany.name} to your workspace.`);
      setShowAddModal(false);
      setNewCompany({
        name: '',
        shortDescription: '',
        website: '',
        sector: 'AI & Machine Learning',
        headquarters: 'Bengaluru',
        fundingStage: 'Seed',
        techSignalsText: '',
        sourceUrl: '',
      });
      fetchCompanies();
    } catch (err) {
      notify(err.message || 'Failed to add startup.', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E4DD] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
            {savedOnlyDefault ? 'Shortlist' : 'Startup Discovery'}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141619]">
            {savedOnlyDefault ? 'Saved Startups' : 'Discover Indian Startups'}
          </h1>
          <p className="mt-1 text-sm text-[#5A5D6A]">
            {savedOnlyDefault
              ? 'Your bookmarked startups ready for founder research and email drafting.'
              : 'Researched startups with verified founders, source URLs, and transparent match scoring.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {!profile?.onboardingCompleted && (
            <Link
              to="/onboarding"
              className="rounded-lg border border-[#C6E0DC] bg-[#F1F8F7] px-3 py-2 text-xs font-medium text-[#0D6E6E] hover:bg-[#E4F2EF]"
            >
              Upload resume to personalize scores
            </Link>
          )}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-3.5 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add startup</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="grid gap-3 rounded-xl border border-[#E6E4DD] bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#8A8E99]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search startup, product, or tech stack..."
            className="w-full rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] py-2 pr-3 pl-9 text-xs text-[#141619] focus:border-[#0D6E6E] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={sector}
          onChange={(e) => setSector(e.target.value)}
          aria-label="Filter by sector"
          className="rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
        >
          <option value="All">All sectors</option>
          {facets.sectors.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="Filter by location"
          className="rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
        >
          <option value="All">All locations</option>
          {facets.locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort startups"
          className="rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
        >
          <option value="match">Sort: Match score</option>
          <option value="name">Sort: Name (A–Z)</option>
          <option value="founded">Sort: Recently founded</option>
        </select>

        {!savedOnlyDefault && (
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
              savedOnly
                ? 'border-[#0D6E6E] bg-[#E8F3F1] text-[#0D6E6E]'
                : 'border-[#DCD9D0] bg-white text-[#4A4E59] hover:bg-[#F3F2EE]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>Saved only</span>
          </button>
        )}
      </div>

      {/* Stage filter pills */}
      {facets.stages.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="mr-1 text-[#666A75]">Stage:</span>
          {['All', ...facets.stages].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStage(st)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                stage === st
                  ? 'bg-[#141619] text-white'
                  : 'border border-[#E6E4DD] bg-white text-[#4A4E59] hover:bg-[#F3F2EE]'
              }`}
            >
              {st}
            </button>
          ))}
          <span className="ml-auto font-mono text-[11px] text-[#666A75]">
            {companies.length} startup{companies.length === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-52 animate-pulse rounded-xl bg-[#EAE8E0]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#F2CFC7] bg-white p-6 text-sm text-[#8B2E1E]">
          {error}
        </div>
      ) : companies.length === 0 ? (
        <div className="rounded-xl border border-[#E6E4DD] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#141619]">
            {savedOnly ? 'No saved startups yet' : 'No startups matched these filters'}
          </p>
          <p className="mt-1 text-xs text-[#666A75]">
            {savedOnly
              ? 'Save startups from Discover to build your outreach shortlist.'
              : 'Try clearing your search or switching sector/location filters.'}
          </p>
          {savedOnly && (
            <Link
              to="/discover"
              className="mt-4 inline-flex items-center rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
            >
              Browse Discover
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {companies.map((c) => (
            <article
              key={c._id}
              className="flex flex-col justify-between rounded-xl border border-[#E6E4DD] bg-white p-5 transition-colors hover:border-[#CBC8BE]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <CompanyMark name={c.name} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/companies/${c.slug}`}
                          className="text-base font-semibold text-[#141619] hover:text-[#0D6E6E]"
                        >
                          {c.name}
                        </Link>
                        {c.isUserAdded && (
                          <span className="rounded bg-[#F3EFF9] px-1.5 py-0.5 text-[10px] font-medium text-[#5A3E85]">
                            Added by you
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A5D6A]">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="h-3 w-3" />
                          {c.sector}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {c.headquarters}
                        </span>
                        {c.fundingStage && c.fundingStage !== 'Unavailable' && (
                          <span>{c.fundingStage}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-md px-2 py-1 font-mono text-xs font-semibold tabular-nums ${
                        c.match?.overallScore >= 65
                          ? 'bg-[#E8F3F1] text-[#0D6E6E]'
                          : c.match?.overallScore >= 35
                            ? 'bg-[#EEF2F7] text-[#30527D]'
                            : 'bg-[#F3F2EE] text-[#5A5D6A]'
                      }`}
                      title={`Match confidence: ${c.match?.confidenceTier}`}
                    >
                      {c.match?.overallScore ?? 0}% match
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSave(c)}
                      className={`rounded-lg border p-1.5 transition-colors ${
                        c.isSaved
                          ? 'border-[#0D6E6E] bg-[#E8F3F1] text-[#0D6E6E]'
                          : 'border-[#E6E4DD] bg-white text-[#666A75] hover:bg-[#F5F4F0]'
                      }`}
                      aria-label={c.isSaved ? `Unsave ${c.name}` : `Save ${c.name}`}
                      title={c.isSaved ? 'Saved' : 'Save startup'}
                    >
                      <Bookmark className="h-4 w-4" fill={c.isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#373B47]">{c.shortDescription}</p>

                {/* Match Reasoning */}
                <div className="mt-3 rounded-lg border border-[#ECEAE2] bg-[#FAF9F6] px-3 py-2">
                  <p className="text-[11px] leading-relaxed text-[#2C303A]">
                    {c.match?.explanation}
                  </p>
                </div>

                {/* Founders summary */}
                {c.founders?.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-[#5A5D6A]">
                    <span className="font-medium text-[#2C303A]">Founders:</span>
                    {c.founders.map((f, idx) => (
                      <Link
                        key={f._id}
                        to={`/founders/${f.slug}`}
                        className="hover:text-[#0D6E6E] hover:underline"
                      >
                        {f.name}
                        {idx < c.founders.length - 1 ? ',' : ''}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE2] pt-3">
                <DataConfidenceBadge level={c.confidenceLevel} />
                <div className="flex items-center gap-2">
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[#5A5D6A] hover:bg-[#F5F4F0] hover:text-[#141619]"
                  >
                    <span>Site</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link
                    to={`/companies/${c.slug}`}
                    className="rounded-lg border border-[#DCD9D0] bg-white px-2.5 py-1 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
                  >
                    Details
                  </Link>
                  {c.founders?.[0] && (
                    <Link
                      to={`/compose?companyId=${c._id}&founderId=${c.founders[0]._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0D6E6E] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#0A5757]"
                    >
                      <PenLine className="h-3 w-3" />
                      <span>Draft</span>
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Startup Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E6E4DD] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-3">
              <h2 className="text-base font-semibold text-[#141619]">Add Startup to Workspace</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded p-1 text-[#666A75] hover:bg-[#F3F2EE]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddCompany} className="mt-4 space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-medium text-[#2C303A]">Company name *</label>
                  <input
                    required
                    type="text"
                    value={newCompany.name}
                    onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-medium text-[#2C303A]">Website (https://...) *</label>
                  <input
                    required
                    type="url"
                    value={newCompany.website}
                    onChange={(e) => setNewCompany({ ...newCompany, website: e.target.value })}
                    placeholder="https://example.com"
                    className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="font-medium text-[#2C303A]">Short description *</label>
                <textarea
                  required
                  rows={2}
                  value={newCompany.shortDescription}
                  onChange={(e) => setNewCompany({ ...newCompany, shortDescription: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="font-medium text-[#2C303A]">Sector</label>
                  <select
                    value={newCompany.sector}
                    onChange={(e) => setNewCompany({ ...newCompany, sector: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-2.5 py-2"
                  >
                    <option>AI & Machine Learning</option>
                    <option>Developer Tools</option>
                    <option>Enterprise Software</option>
                    <option>Fintech</option>
                    <option>Cybersecurity</option>
                    <option>Healthtech</option>
                    <option>Climate Technology</option>
                    <option>Consumer Technology</option>
                  </select>
                </div>
                <div>
                  <label className="font-medium text-[#2C303A]">Headquarters *</label>
                  <input
                    required
                    type="text"
                    value={newCompany.headquarters}
                    onChange={(e) => setNewCompany({ ...newCompany, headquarters: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-medium text-[#2C303A]">Funding stage</label>
                  <input
                    type="text"
                    value={newCompany.fundingStage}
                    onChange={(e) => setNewCompany({ ...newCompany, fundingStage: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="font-medium text-[#2C303A]">Tech signals (comma-separated)</label>
                <input
                  type="text"
                  value={newCompany.techSignalsText}
                  onChange={(e) => setNewCompany({ ...newCompany, techSignalsText: e.target.value })}
                  placeholder="React, Node.js, PostgreSQL"
                  className="mt-1 w-full rounded-lg border border-[#DCD9D0] px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-[#DCD9D0] px-3.5 py-2 font-medium text-[#373B47]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="rounded-lg bg-[#0D6E6E] px-4 py-2 font-medium text-white hover:bg-[#0A5757]"
                >
                  {adding ? 'Saving...' : 'Add startup'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
