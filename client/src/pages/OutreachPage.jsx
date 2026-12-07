import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Archive, RotateCcw, Calendar, PenLine } from 'lucide-react';
import { api } from '../lib/api.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';

export default function OutreachPage() {
  const { notify } = useWorkspace();
  const [records, setRecords] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [sort, setSort] = useState('updated');

  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  const fetchOutreach = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getOutreach({
        status: statusFilter,
        archived: showArchived ? 'true' : 'false',
        search,
        sort,
      });
      setRecords(res.records || []);
      setStatuses(res.statuses || []);
    } catch (err) {
      notify(err.message || 'Failed to load outreach pipeline.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showArchived, search, sort, notify]);

  useEffect(() => {
    const t = setTimeout(fetchOutreach, 150);
    return () => clearTimeout(t);
  }, [fetchOutreach]);

  const updateRecord = async (id, patch, toastMsg) => {
    try {
      const res = await api.updateOutreach(id, patch);
      setRecords((prev) =>
        prev
          .map((r) => (r._id === id ? res.record : r))
          .filter((r) => (showArchived ? r.isArchived : !r.isArchived))
      );
      if (toastMsg) notify(toastMsg);
    } catch (err) {
      notify(err.message || 'Failed to update record.', 'error');
    }
  };

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E4DD] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
            Outreach Pipeline
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141619]">
            Manage conversations & follow-ups
          </h1>
          <p className="mt-1 text-sm text-[#5A5D6A]">
            Track statuses manually or via test-send handoffs. Replies and meetings are recorded only when you log them.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              !showArchived
                ? 'bg-[#141619] text-white'
                : 'border border-[#DCD9D0] bg-white text-[#373B47]'
            }`}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              showArchived
                ? 'bg-[#141619] text-white'
                : 'border border-[#DCD9D0] bg-white text-[#373B47]'
            }`}
          >
            Archived
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-[#E6E4DD] bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#8A8E99]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, founder, or note..."
            className="w-full rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] py-2 pr-3 pl-9 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by outreach status"
          className="rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-2 text-xs"
        >
          <option value="All">All statuses</option>
          {statuses.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort outreach records"
          className="rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-2 text-xs"
        >
          <option value="updated">Sort: Recently updated</option>
          <option value="followUp">Sort: Follow-up date</option>
          <option value="company">Sort: Company name</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-[#EAE8E0]" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-[#E6E4DD] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#141619]">
            {showArchived ? 'No archived outreach records' : 'Your outreach pipeline is empty'}
          </p>
          <p className="mt-1 text-xs text-[#666A75]">
            {showArchived
              ? 'Archived companies and drafts will appear here for safe restoration.'
              : 'Save a startup in Discover or save an email draft in Composer to start tracking.'}
          </p>
          {!showArchived && (
            <Link
              to="/discover"
              className="mt-4 inline-flex rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white"
            >
              Discover startups
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => {
            const isDue = rec.followUpDate && new Date(rec.followUpDate) <= todayEnd;
            return (
              <div
                key={rec._id}
                className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/companies/${rec.companyId?.slug}`}
                        className="text-base font-semibold text-[#141619] hover:text-[#0D6E6E]"
                      >
                        {rec.companyId?.name || 'Startup'}
                      </Link>
                      <span className="text-xs text-[#666A75]">·</span>
                      <span className="text-xs font-medium text-[#2C303A]">
                        {rec.founderId?.name || 'Leadership'}
                      </span>
                      <span className="rounded bg-[#F3F2EE] px-1.5 py-0.5 text-[10px] font-medium text-[#5A5D6A]">
                        {rec.recordOrigin === 'test_handoff' ? 'Test handoff' : 'Manual record'}
                      </span>
                      {isDue && !rec.isArchived && (
                        <span className="rounded bg-[#FDF0ED] px-2 py-0.5 text-[10px] font-semibold text-[#9B3B2B]">
                          Follow-up due
                        </span>
                      )}
                    </div>

                    {rec.draftId && (
                      <p className="mt-1 text-xs text-[#5A5D6A]">
                        Draft: <span className="font-medium text-[#141619]">{rec.draftId.subject}</span>
                      </p>
                    )}

                    {rec.lastTestSentAt && (
                      <p className="mt-1 text-[11px] text-[#0D6E6E]">
                        Test-send handoff to {rec.lastTestSentTo} ({rec.testSentCount}x) · Last:{' '}
                        {new Date(rec.lastTestSentAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={rec.status}
                      onChange={(e) =>
                        updateRecord(
                          rec._id,
                          { status: e.target.value },
                          `Status updated to "${e.target.value}".`
                        )
                      }
                      aria-label="Outreach status"
                      className="rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#141619]"
                    >
                      {statuses.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <div className="inline-flex items-center gap-1 rounded-lg border border-[#DCD9D0] bg-white px-2 py-1 text-xs">
                      <Calendar className="h-3.5 w-3.5 text-[#666A75]" />
                      <input
                        type="date"
                        value={
                          rec.followUpDate
                            ? new Date(rec.followUpDate).toISOString().slice(0, 10)
                            : ''
                        }
                        onChange={(e) =>
                          updateRecord(
                            rec._id,
                            { followUpDate: e.target.value || null },
                            'Follow-up date updated.'
                          )
                        }
                        aria-label="Follow-up date"
                        className="bg-transparent text-xs focus:outline-none"
                      />
                    </div>

                    {rec.draftId?._id ? (
                      <Link
                        to={`/compose?draftId=${rec.draftId._id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCD9D0] px-2.5 py-1.5 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        <span>Open draft</span>
                      </Link>
                    ) : (
                      <Link
                        to={`/compose?companyId=${rec.companyId?._id}&founderId=${rec.founderId?._id || ''}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCD9D0] px-2.5 py-1.5 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        <span>Draft</span>
                      </Link>
                    )}

                    {rec.isArchived ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateRecord(rec._id, { restore: true }, 'Record restored to active pipeline.')
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C6E0DC] bg-[#F1F8F7] px-2.5 py-1.5 text-xs font-medium text-[#0D6E6E]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Restore</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          updateRecord(rec._id, { isArchived: true }, 'Moved record to archive.')
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCD9D0] px-2.5 py-1.5 text-xs text-[#666A75] hover:bg-[#F3F2EE]"
                        title="Archive record"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Notes */}
                <div className="mt-3 border-t border-[#ECEAE2] pt-3">
                  {editingNoteId === rec._id ? (
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add research notes, warm intro angle, or follow-up reminder..."
                        className="flex-1 rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-xs focus:border-[#0D6E6E] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await updateRecord(rec._id, { notes: noteDraft }, 'Notes saved.');
                          setEditingNoteId(null);
                        }}
                        className="rounded-lg bg-[#0D6E6E] px-3 py-1.5 text-xs font-medium text-white"
                      >
                        Save note
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <p className="text-[#4A4E59]">
                        <span className="font-medium text-[#666A75]">Notes: </span>
                        {rec.notes || 'No notes recorded yet.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(rec._id);
                          setNoteDraft(rec.notes || '');
                        }}
                        className="shrink-0 font-medium text-[#0D6E6E] hover:underline"
                      >
                        {rec.notes ? 'Edit note' : 'Add note'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
