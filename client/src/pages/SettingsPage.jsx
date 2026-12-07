import { useState } from 'react';
import { Download, RotateCcw, Shield, AlertTriangle, Save } from 'lucide-react';
import { api } from '../lib/api.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';

export default function SettingsPage() {
  const { profile, updateProfile, resetWorkspace, notify } = useWorkspace();
  const [emailInput, setEmailInput] = useState(profile?.email || '');
  const [savingEmail, setSavingEmail] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSaveEmail = async (e) => {
    e.preventDefault();
    try {
      setSavingEmail(true);
      await updateProfile({
        ...(profile || {}),
        email: emailInput.trim().toLowerCase(),
      });
      notify('Saved email address for Demo Safety Mode test-sends.');
    } catch (err) {
      notify(err.message || 'Invalid email address.', 'error');
    } finally {
      setSavingEmail(false);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const data = await api.exportWorkspace();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reachout-workspace-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Exported workspace data as JSON.');
    } catch (err) {
      notify(err.message || 'Export failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleReset = async () => {
    try {
      setResetting(true);
      await resetWorkspace();
      setEmailInput('');
      setConfirmResetOpen(false);
    } catch (err) {
      notify(err.message || 'Could not reset workspace.', 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6E4DD] pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
          Workspace & Privacy
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141619]">Settings</h1>
        <p className="mt-1 text-sm text-[#5A5D6A]">
          Manage your test-send address, export workspace records, or reset your isolated session.
        </p>
      </div>

      {/* Email for Demo Safety Mode */}
      <section className="rounded-xl border border-[#E6E4DD] bg-white p-6">
        <h2 className="text-sm font-semibold text-[#141619]">
          Personal Email (Demo Safety Mode)
        </h2>
        <p className="mt-1 text-xs text-[#5A5D6A]">
          Reachout blocks outbound founder emails in demo mode. Test-send drafts can only open a
          local <code>mailto:</code> handoff addressed to this saved email.
        </p>

        <form onSubmit={handleSaveEmail} className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="you@example.com"
            className="w-full max-w-sm rounded-lg border border-[#DCD9D0] px-3 py-2 text-sm focus:border-[#0D6E6E] focus:outline-none"
          />
          <button
            type="submit"
            disabled={savingEmail}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{savingEmail ? 'Saving...' : 'Save email'}</span>
          </button>
        </form>
      </section>

      {/* Privacy & Data Isolation */}
      <section className="rounded-xl border border-[#E6E4DD] bg-white p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#0D6E6E]" />
          <h2 className="text-sm font-semibold text-[#141619]">
            Anonymous Workspace Isolation & Privacy
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-[#4A4E59]">
          To let you evaluate Reachout immediately without a login wall while protecting your data,
          your browser holds a 256-bit random workspace token. Only its SHA-256 hash is stored in
          MongoDB, isolating your candidate profile, saved startups, email drafts, and outreach
          pipeline from every other visitor.
        </p>
        <div className="pt-2">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-4 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exporting ? 'Preparing JSON...' : 'Export my workspace data (JSON)'}</span>
          </button>
        </div>
      </section>

      {/* Reset Workspace */}
      <section className="rounded-xl border border-[#F2CFC7] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#8B2E1E]">Reset Workspace</h2>
            <p className="mt-1 text-xs text-[#5A5D6A]">
              Permanently deletes your profile, saved companies, drafts, and outreach records from
              MongoDB and issues a fresh workspace token.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6B8AE] bg-[#FDF0ED] px-4 py-2 text-xs font-medium text-[#8B2E1E] hover:bg-[#FAE2DC]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset workspace</span>
          </button>
        </div>
      </section>

      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E6E4DD] bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#9B3B2B]" />
              <div>
                <h3 className="text-base font-semibold text-[#141619]">
                  Confirm workspace reset?
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5A5D6A]">
                  This will remove your current candidate profile, saved startups, email drafts, and
                  outreach tracking records. Curated startup data remains intact.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-[#DCD9D0] px-3.5 py-2 text-xs font-medium text-[#373B47]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={handleReset}
                className="rounded-lg bg-[#9B3B2B] px-4 py-2 text-xs font-medium text-white hover:bg-[#7D2E21]"
              >
                {resetting ? 'Resetting...' : 'Yes, reset workspace'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
