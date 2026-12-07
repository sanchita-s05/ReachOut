import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles,
  RefreshCw,
  Copy,
  Save,
  CheckCircle2,
  Trash2,
  Mail,
  ExternalLink,
  Info,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { EmailConfidenceBadge } from '../components/ConfidenceBadge.jsx';
import { TestSendModal } from '../components/TestSendModal.jsx';

const TONES = ['Builder-to-Founder', 'Concise & Direct', 'Warm & Curious'];

function countWords(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

export default function ComposerPage() {
  const [searchParams] = useSearchParams();
  const { profile, notify } = useWorkspace();

  const [companies, setCompanies] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCompanyId, setSelectedCompanyId] = useState(searchParams.get('companyId') || '');
  const [selectedFounderId, setSelectedFounderId] = useState(searchParams.get('founderId') || '');
  const [targetRole, setTargetRole] = useState('');
  const [tone, setTone] = useState('Builder-to-Founder');
  const [selectedProjectTitle, setSelectedProjectTitle] = useState('');
  const [variantIndex, setVariantIndex] = useState(0);

  const [activeDraftId, setActiveDraftId] = useState(searchParams.get('draftId') || '');
  const [draftStatus, setDraftStatus] = useState('draft');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [evidenceUsed, setEvidenceUsed] = useState([]);
  const [candidateFactsUsed, setCandidateFactsUsed] = useState([]);
  const [companyFactsUsed, setCompanyFactsUsed] = useState([]);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testSending, setTestSending] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [compRes, draftsRes] = await Promise.all([api.getCompanies(), api.getDrafts()]);
      const compList = compRes.companies || [];
      const draftList = draftsRes.drafts || [];
      setCompanies(compList);
      setDrafts(draftList);

      const paramDraftId = searchParams.get('draftId');
      if (paramDraftId) {
        const foundDraft = draftList.find((d) => d._id === paramDraftId);
        if (foundDraft) {
          setActiveDraftId(foundDraft._id);
          setSelectedCompanyId(foundDraft.companyId?._id || '');
          setSelectedFounderId(foundDraft.founderId?._id || '');
          setTargetRole(foundDraft.targetRole || '');
          setTone(foundDraft.tone || 'Builder-to-Founder');
          setSubject(foundDraft.subject || '');
          setBody(foundDraft.body || '');
          setDraftStatus(foundDraft.status || 'draft');
          setEvidenceUsed(foundDraft.evidenceUsed || []);
          setCandidateFactsUsed(foundDraft.candidateFactsUsed || []);
          setCompanyFactsUsed(foundDraft.companyFactsUsed || []);
          return;
        }
      }

      const paramCompId = searchParams.get('companyId');
      const initialComp = compList.find((c) => c._id === paramCompId) || compList[0];
      if (initialComp) {
        setSelectedCompanyId(initialComp._id);
        const paramFounderId = searchParams.get('founderId');
        const initialFounder =
          initialComp.founders?.find((f) => f._id === paramFounderId) ||
          initialComp.founders?.[0];
        if (initialFounder) setSelectedFounderId(initialFounder._id);
        setTargetRole(
          (profile?.preferredRoles || [])[0] ||
            (initialComp.relevantRoles || [])[0] ||
            'Software Engineering Intern'
        );
      }
    } catch (err) {
      notify(err.message || 'Failed to load composer data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify, profile, searchParams]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedCompany = useMemo(
    () => companies.find((c) => c._id === selectedCompanyId) || null,
    [companies, selectedCompanyId]
  );

  const selectedFounder = useMemo(
    () => selectedCompany?.founders?.find((f) => f._id === selectedFounderId) || null,
    [selectedCompany, selectedFounderId]
  );

  const handleCompanyChange = (newId) => {
    setSelectedCompanyId(newId);
    const comp = companies.find((c) => c._id === newId);
    setSelectedFounderId(comp?.founders?.[0]?._id || '');
    setActiveDraftId('');
    setDraftStatus('draft');
  };

  const handleGenerate = async (nextVariant = variantIndex) => {
    if (!selectedCompanyId || !selectedFounderId) {
      notify('Select a company and founder first.', 'error');
      return;
    }
    try {
      setGenerating(true);
      const res = await api.generateDraft({
        companyId: selectedCompanyId,
        founderId: selectedFounderId,
        targetRole,
        tone,
        selectedProjectTitle,
        variantIndex: nextVariant,
      });
      const g = res.generated;
      setSubject(g.subject);
      setBody(g.body);
      setEvidenceUsed(g.evidenceUsed || []);
      setCandidateFactsUsed(g.candidateFactsUsed || []);
      setCompanyFactsUsed(g.companyFactsUsed || []);
      setDraftStatus('draft');
      setVariantIndex(nextVariant);
      notify('Generated personalized draft from your profile and company research.');
    } catch (err) {
      notify(err.message || 'Failed to generate draft.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async (nextStatus = draftStatus) => {
    if (!subject.trim() || !body.trim()) {
      notify('Generate or write a subject and email body before saving.', 'error');
      return null;
    }
    try {
      setSaving(true);
      if (activeDraftId) {
        const res = await api.updateDraft(activeDraftId, {
          subject,
          body,
          targetRole,
          tone,
          status: nextStatus,
        });
        setDraftStatus(res.draft.status);
        setDrafts((prev) => prev.map((d) => (d._id === res.draft._id ? res.draft : d)));
        notify(
          nextStatus === 'reviewed'
            ? 'Draft marked as reviewed.'
            : 'Draft changes saved to MongoDB.'
        );
        return res.draft;
      } else {
        const res = await api.saveDraft({
          companyId: selectedCompanyId,
          founderId: selectedFounderId,
          targetRole: targetRole || 'Software Engineering Intern',
          tone,
          subject,
          body,
          status: nextStatus,
          evidenceUsed,
          candidateFactsUsed,
          companyFactsUsed,
        });
        setActiveDraftId(res.draft._id);
        setDraftStatus(res.draft.status);
        setDrafts((prev) => [res.draft, ...prev]);
        notify('Saved new draft to MongoDB.');
        return res.draft;
      }
    } catch (err) {
      notify(err.message || 'Could not save draft.', 'error');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = async () => {
    if (activeDraftId) {
      try {
        await api.updateDraft(activeDraftId, { status: 'discarded' });
        setDrafts((prev) => prev.filter((d) => d._id !== activeDraftId));
        notify('Draft discarded.', 'info');
      } catch (err) {
        notify(err.message || 'Could not discard draft.', 'error');
        return;
      }
    }
    setActiveDraftId('');
    setSubject('');
    setBody('');
    setEvidenceUsed([]);
    setDraftStatus('draft');
  };

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} copied to clipboard.`);
    } catch {
      notify('Clipboard copy failed in this browser context.', 'error');
    }
  };

  const openTestSend = async () => {
    if (!subject.trim()) {
      notify('Add an email subject before opening in Gmail.', 'error');
      return;
    }
    if (!body.trim()) {
      notify('Write or generate an email body before opening in Gmail.', 'error');
      return;
    }
    const saved = await handleSaveDraft(draftStatus);
    if (!saved) return;
    setTestModalOpen(true);
  };

  const handleRecordHandoff = async (userEmail, channel = 'gmail') => {
    try {
      setTestSending(true);
      const res = await api.testSendDraft(activeDraftId, {
        recipientEmail: userEmail,
        confirmed: true,
        channel,
      });
      setTestModalOpen(false);
      if (channel === 'gmail') {
        notify({
          title: 'Email ready in Gmail',
          description:
            "Your test email has been prepared. Review the message in Gmail and click Send when you're ready.",
          type: 'success',
        });
      } else {
        notify({
          title: 'Email ready in your mail app',
          description: res.notice,
          type: 'info',
        });
      }
    } catch (err) {
      notify(err.message || 'Could not prepare test email.', 'error');
    } finally {
      setTestSending(false);
    }
  };

  const loadExistingDraft = (d) => {
    setActiveDraftId(d._id);
    setSelectedCompanyId(d.companyId?._id || '');
    setSelectedFounderId(d.founderId?._id || '');
    setTargetRole(d.targetRole || '');
    setTone(d.tone || 'Builder-to-Founder');
    setSubject(d.subject || '');
    setBody(d.body || '');
    setDraftStatus(d.status || 'draft');
    setEvidenceUsed(d.evidenceUsed || []);
    setCandidateFactsUsed(d.candidateFactsUsed || []);
    setCompanyFactsUsed(d.companyFactsUsed || []);
  };

  const wordCount = countWords(body);

  if (loading) {
    return <div className="h-72 animate-pulse rounded-xl bg-[#EAE8E0]" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E4DD] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
            Outreach Composer
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141619]">
            Compose evidence-backed outreach
          </h1>
          <p className="mt-1 text-sm text-[#5A5D6A]">
            Deterministic JavaScript composer — connects your real work to verified startup context
            without external AI APIs.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#666A75]">
          <Info className="h-3.5 w-3.5 text-[#0D6E6E]" />
          <span>Target length: 80–130 words</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Left: Target Selection & Personalization Evidence */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-4 space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-[#141619]">Recipient & Context</h2>

            <div>
              <label className="font-medium text-[#2C303A]">Startup</label>
              <select
                value={selectedCompanyId}
                onChange={(e) => handleCompanyChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-2.5 py-2 text-xs"
              >
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.match?.overallScore ?? 0}% match)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium text-[#2C303A]">Founder</label>
              <select
                value={selectedFounderId}
                onChange={(e) => {
                  setSelectedFounderId(e.target.value);
                  setActiveDraftId('');
                }}
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-2.5 py-2 text-xs"
              >
                {(selectedCompany?.founders || []).map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name} — {f.role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium text-[#2C303A]">Target role / opportunity</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Software Engineering Intern"
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-2.5 py-2 text-xs"
              />
            </div>

            <div>
              <label className="font-medium text-[#2C303A]">Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-2.5 py-2 text-xs"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {profile?.projects?.length > 0 && (
              <div>
                <label className="font-medium text-[#2C303A]">Highlight project</label>
                <select
                  value={selectedProjectTitle}
                  onChange={(e) => setSelectedProjectTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-2.5 py-2 text-xs"
                >
                  <option value="">Auto-select best matching project</option>
                  {profile.projects.map((p) => (
                    <option key={p.title} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                disabled={generating}
                onClick={() => handleGenerate(0)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0D6E6E] px-3 py-2 text-xs font-medium text-white hover:bg-[#0A5757] disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{generating ? 'Generating...' : 'Generate email'}</span>
              </button>
              <button
                type="button"
                disabled={generating}
                onClick={() => handleGenerate(variantIndex + 1)}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
                title="Generate another factual angle"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Regenerate</span>
              </button>
            </div>
          </div>

          {/* Evidence Attribution */}
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-4 space-y-3 text-xs">
            <h3 className="font-semibold text-[#141619]">Personalization Evidence</h3>

            {evidenceUsed.length === 0 && candidateFactsUsed.length === 0 ? (
              <p className="text-[#666A75]">
                Click <strong>Generate email</strong> to see exactly which candidate and startup
                facts informed the draft.
              </p>
            ) : (
              <>
                {evidenceUsed.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0D6E6E]">
                      Verified links
                    </p>
                    <ul className="mt-1 space-y-1 text-[#2C303A]">
                      {evidenceUsed.map((ev, i) => (
                        <li key={i} className="leading-relaxed">• {ev}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {candidateFactsUsed.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5A5D6A]">
                      Candidate info used
                    </p>
                    <ul className="mt-1 space-y-1 text-[#373B47]">
                      {candidateFactsUsed.map((cf, i) => (
                        <li key={i}>• {cf}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {companyFactsUsed.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5A5D6A]">
                      Startup / Founder info used
                    </p>
                    <ul className="mt-1 space-y-1 text-[#373B47]">
                      {companyFactsUsed.map((cf, i) => (
                        <li key={i}>• {cf}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {selectedCompany && (
              <div className="border-t border-[#ECEAE2] pt-2">
                <Link
                  to={`/companies/${selectedCompany.slug}`}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0D6E6E] hover:underline"
                >
                  <span>View full research & sources for {selectedCompany.name}</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right: Editor & Controls */}
        <div className="space-y-5">
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-5 space-y-4">
            {/* Recipient Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE2] pb-3">
              <div>
                <p className="text-xs text-[#666A75]">Recipient</p>
                <p className="text-sm font-semibold text-[#141619]">
                  {selectedFounder
                    ? `${selectedFounder.name} · ${selectedFounder.role} (${selectedCompany?.name})`
                    : 'Select a founder'}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#5A5D6A]">
                  {selectedFounder?.publicEmail || 'No direct public founder email listed'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {selectedFounder && <EmailConfidenceBadge status={selectedFounder.emailStatus} />}
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium ${
                    wordCount >= 75 && wordCount <= 135
                      ? 'bg-[#E8F3F1] text-[#0D6E6E]'
                      : 'bg-[#F8F3E6] text-[#85580A]'
                  }`}
                >
                  {wordCount} words
                </span>
              </div>
            </div>

            {/* Subject */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#2C303A]">Subject</label>
                <button
                  type="button"
                  onClick={() => copyText(subject, 'Subject')}
                  disabled={!subject}
                  className="inline-flex items-center gap-1 text-[11px] text-[#5A5D6A] hover:text-[#141619] disabled:opacity-40"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy subject</span>
                </button>
              </div>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Generate an email or write your subject line..."
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-sm text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
              />
            </div>

            {/* Body */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#2C303A]">Email body</label>
                <button
                  type="button"
                  onClick={() => copyText(body, 'Email body')}
                  disabled={!body}
                  className="inline-flex items-center gap-1 text-[11px] text-[#5A5D6A] hover:text-[#141619] disabled:opacity-40"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy body</span>
                </button>
              </div>
              <textarea
                rows={11}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Click 'Generate email' on the left to build a tailored, evidence-backed draft you can freely edit..."
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white p-3.5 text-sm leading-relaxed text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
              />
            </div>

            {/* Actions Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE2] pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveDraft('draft')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{activeDraftId ? 'Update draft' : 'Save draft'}</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveDraft('reviewed')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6E0DC] bg-[#F1F8F7] px-3 py-2 text-xs font-medium text-[#0D6E6E] hover:bg-[#E4F2EF]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{draftStatus === 'reviewed' ? 'Reviewed' : 'Mark as reviewed'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(`Subject: ${subject}\n\n${body}`, 'Complete email')}
                  disabled={!subject && !body}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE] disabled:opacity-40"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy all</span>
                </button>
                <button
                  type="button"
                  onClick={handleDiscard}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9B3B2B] hover:bg-[#FDF0ED]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Discard</span>
                </button>
              </div>

              <button
                type="button"
                onClick={openTestSend}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#141619] px-4 py-2 text-xs font-medium text-white hover:bg-[#2C303A]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Open in Gmail</span>
              </button>
            </div>
          </div>

          {/* Saved Drafts List */}
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#141619]">
              Saved Drafts ({drafts.length})
            </h2>
            {drafts.length === 0 ? (
              <p className="mt-2 text-xs text-[#666A75]">
                No saved drafts yet. Saved drafts persist in MongoDB across browser refreshes.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#ECEAE2]">
                {drafts.map((d) => (
                  <button
                    key={d._id}
                    type="button"
                    onClick={() => loadExistingDraft(d)}
                    className={`flex w-full items-center justify-between gap-3 py-2.5 px-2 text-left rounded-lg transition-colors ${
                      activeDraftId === d._id ? 'bg-[#F1F8F7]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#141619]">{d.subject}</p>
                      <p className="text-[11px] text-[#666A75]">
                        {d.companyId?.name} · {d.founderId?.name} · {d.wordCount} words
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-medium ${
                        d.status === 'reviewed'
                          ? 'bg-[#E8F3F1] text-[#0D6E6E]'
                          : 'bg-[#F8F3E6] text-[#85580A]'
                      }`}
                    >
                      {d.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <TestSendModal
        isOpen={testModalOpen}
        onClose={() => setTestModalOpen(false)}
        userEmail={profile?.email || ''}
        draft={{ subject, body }}
        onRecordHandoff={handleRecordHandoff}
        busy={testSending}
      />
    </div>
  );
}
