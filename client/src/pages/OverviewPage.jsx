import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  PenLine,
  CalendarClock,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { CompanyMark } from '../components/BrandMark.jsx';

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await api.getDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-52 animate-pulse rounded-md bg-[#EAE8E0]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-[#EAE8E0]" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-[#F2CFC7] bg-white p-6 text-sm text-[#8B2E1E]">
        {error}
      </div>
    );
  }

  const m = data.metrics;
  const profileOk = data.profileSummary?.onboardingCompleted && data.profileSummary?.skillsCount > 0;
  const statusEntries = Object.entries(data.statusCounts || {});
  const totalPipeline = statusEntries.reduce((sum, [, count]) => sum + count, 0);

  const nextAction = !profileOk
    ? {
        title: 'Complete your candidate profile or upload a resume',
        desc: 'Add your skills, projects, and preferences so Reachout can score Indian startups accurately.',
        to: '/onboarding',
        cta: 'Start onboarding',
        icon: Upload,
      }
    : m.savedCompaniesCount === 0
      ? {
          title: 'Explore your matched Indian startups',
          desc: 'Browse the researched startup database sorted by your profile match score and bookmark your top targets.',
          to: '/discover',
          cta: 'Discover startups',
          icon: Compass,
        }
      : m.draftsCreatedCount === 0
        ? {
            title: 'Write your first evidence-backed outreach draft',
            desc: `You have ${m.savedCompaniesCount} saved company(ies). Generate a tailored 80–130 word email for a founder.`,
            to: '/compose',
            cta: 'Open Composer',
            icon: PenLine,
          }
        : {
            title: 'Manage your outreach pipeline & follow-ups',
            desc: `You have ${m.draftsAwaitingReviewCount} draft(s) awaiting review and ${m.followUpsDueCount} follow-up(s) due.`,
            to: '/outreach',
            cta: 'View pipeline',
            icon: CalendarClock,
          };

  const NextIcon = nextAction.icon;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E4DD] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
            Workspace Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141619]">
            {data.profileSummary?.name
              ? `Welcome back, ${data.profileSummary.name}`
              : 'Your Outreach Workspace'}
          </h1>
          <p className="mt-1 text-sm text-[#5A5D6A]">
            Live metrics computed directly from your saved startups, drafts, and outreach records.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link
            to="/discover"
            className="rounded-lg border border-[#DCD9D0] bg-white px-3.5 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
          >
            Discover startups
          </Link>
          <Link
            to="/compose"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
          >
            <PenLine className="h-3.5 w-3.5" />
            <span>New draft</span>
          </Link>
        </div>
      </div>

      {/* Recommended Next Step */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6E0DC] bg-[#F4FAF9] p-5">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0D6E6E] text-white">
            <NextIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0D6E6E]">
              Recommended next step
            </p>
            <h2 className="mt-0.5 text-sm font-semibold text-[#141619]">{nextAction.title}</h2>
            <p className="mt-0.5 text-xs text-[#4A4E59]">{nextAction.desc}</p>
          </div>
        </div>
        <Link
          to={nextAction.to}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
        >
          <span>{nextAction.cta}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Persisted Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Startups in catalog', value: m.totalCompaniesDiscovered, sub: 'Verified records' },
          { label: 'Saved companies', value: m.savedCompaniesCount, sub: `${m.foundersResearchedCount} founders tracked` },
          { label: 'Drafts created', value: m.draftsCreatedCount, sub: `${m.draftsAwaitingReviewCount} awaiting review` },
          { label: 'Test-send handoffs', value: m.testSendsCount, sub: 'Sent only to your inbox' },
          { label: 'Follow-ups due', value: m.followUpsDueCount, sub: `${m.manualRepliesCount} manual replies` },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-[#E6E4DD] bg-white p-4">
            <p className="text-xs font-medium text-[#666A75]">{stat.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#141619]">
              {stat.value}
            </p>
            <p className="mt-1 text-[11px] text-[#787C87]">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Pipeline Status Distribution (only shown if there is real activity) */}
      {totalPipeline > 0 && (
        <div className="rounded-xl border border-[#E6E4DD] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#141619]">Outreach Pipeline Breakdown</h2>
            <span className="text-xs text-[#666A75]">{totalPipeline} active record(s)</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {statusEntries.map(([status, count]) => (
              <div
                key={status}
                className="flex items-center gap-2 rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-1.5 text-xs"
              >
                <span className="font-medium text-[#2C303A]">{status}</span>
                <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0D6E6E]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Two-Column Activity Sections */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Matched Startups */}
        <div className="rounded-xl border border-[#E6E4DD] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#ECEAE2] pb-3">
            <h2 className="text-sm font-semibold text-[#141619]">
              {profileOk ? 'Top Matches for Your Profile' : 'Featured Researched Startups'}
            </h2>
            <Link to="/discover" className="text-xs font-medium text-[#0D6E6E] hover:underline">
              See all
            </Link>
          </div>

          <div className="mt-3 divide-y divide-[#ECEAE2]">
            {(data.topMatches || []).map((c) => (
              <Link
                key={c._id}
                to={`/companies/${c.slug}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-[#FAF9F6] -mx-2 px-2 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CompanyMark name={c.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#141619]">{c.name}</p>
                    <p className="truncate text-xs text-[#666A75]">
                      {c.sector} · {c.headquarters}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-[#E8F3F1] px-2 py-0.5 font-mono text-xs font-medium text-[#0D6E6E]">
                  {c.match?.overallScore ?? 0}%
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Drafts or Follow-ups */}
        <div className="rounded-xl border border-[#E6E4DD] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#ECEAE2] pb-3">
            <h2 className="text-sm font-semibold text-[#141619]">Recent Email Drafts</h2>
            <Link to="/compose" className="text-xs font-medium text-[#0D6E6E] hover:underline">
              Open Composer
            </Link>
          </div>

          {data.recentDrafts?.length === 0 ? (
            <div className="py-8 text-center">
              <PenLine className="mx-auto h-6 w-6 text-[#989CA6]" />
              <p className="mt-2 text-xs font-medium text-[#2C303A]">No saved drafts yet</p>
              <p className="mt-1 text-xs text-[#666A75]">
                Pick a startup and founder in Discover or Composer to generate your first personalized draft.
              </p>
              <Link
                to="/compose"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#141619] hover:bg-[#EFECE4]"
              >
                Go to Composer
              </Link>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#ECEAE2]">
              {data.recentDrafts.map((d) => (
                <Link
                  key={d._id}
                  to={`/compose?draftId=${d._id}`}
                  className="flex items-start justify-between gap-3 py-3 -mx-2 px-2 rounded-lg hover:bg-[#FAF9F6]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#141619]">{d.subject}</p>
                    <p className="mt-0.5 text-[11px] text-[#666A75]">
                      To {d.founderId?.name} ({d.companyId?.name}) · {d.wordCount} words
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${
                      d.status === 'reviewed'
                        ? 'bg-[#E8F3F1] text-[#0D6E6E]'
                        : 'bg-[#F8F3E6] text-[#85580A]'
                    }`}
                  >
                    {d.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Follow-ups Due & Manual Outreach Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E6E4DD] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#ECEAE2] pb-3">
            <h2 className="text-sm font-semibold text-[#141619]">Follow-ups Due</h2>
            <Link to="/outreach" className="text-xs font-medium text-[#0D6E6E] hover:underline">
              Manage pipeline
            </Link>
          </div>
          {data.dueFollowUps?.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#666A75]">
              No follow-ups due right now. Set follow-up dates in the Outreach pipeline.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#ECEAE2]">
              {data.dueFollowUps.map((item) => (
                <li key={item._id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-medium text-[#141619]">
                      {item.companyId?.name} — {item.founderId?.name}
                    </p>
                    <p className="text-[11px] text-[#666A75]">Status: {item.status}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#85580A]">
                    {item.followUpDate
                      ? new Date(item.followUpDate).toLocaleDateString()
                      : 'Due now'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[#E6E4DD] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#ECEAE2] pb-3">
            <h2 className="text-sm font-semibold text-[#141619]">Manual Outreach Summary & Activity</h2>
            <span className="text-[11px] text-[#787C87]">
              {m.manualContactedCount} contacted · {m.meetingsRecordedCount} meetings
            </span>
          </div>
          {data.recentActivity?.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#666A75]">
              No workspace activity logged yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {data.recentActivity.slice(0, 6).map((act) => (
                <li key={act._id} className="flex items-start gap-2.5 text-xs">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D6E6E]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[#2C303A]">{act.summary}</p>
                    <p className="text-[10px] text-[#8A8E99]">
                      {new Date(act.createdAt).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
