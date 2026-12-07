import { useState } from 'react';
import { ShieldCheck, ExternalLink, X, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export function TestSendModal({ isOpen, onClose, userEmail, draft, onConfirmTestSend, busy }) {
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen || !draft) return null;

  const hasValidUserEmail = Boolean(userEmail && userEmail.includes('@'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="test-send-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E6E4DD] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E4DD] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8F3E6] text-[#85580A]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 id="test-send-title" className="text-base font-semibold text-[#141619]">
                Demo Safety Mode — Test Send Confirmation
              </h2>
              <p className="text-xs text-[#666A75]">
                Founder outreach is disabled. Test sends go only to your own address.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#666A75] hover:bg-[#F3F2EE] hover:text-[#141619]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {!hasValidUserEmail ? (
            <div className="rounded-lg border border-[#F2CFC7] bg-[#FDF0ED] p-4 text-sm text-[#8B2E1E]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">No personal email saved yet</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    Demo safety mode requires your own email address before testing a mail client handoff.
                  </p>
                  <Link
                    to="/profile"
                    onClick={onClose}
                    className="mt-3 inline-flex items-center rounded-md bg-[#8B2E1E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#732316]"
                  >
                    Add your email in Profile
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] p-3.5 text-xs">
                <div className="grid grid-cols-[90px_1fr] gap-y-2">
                  <span className="font-medium text-[#666A75]">Recipient:</span>
                  <span className="font-mono font-medium text-[#141619]">
                    {userEmail} <span className="text-[#0D6E6E]">(your saved address — locked)</span>
                  </span>
                  <span className="font-medium text-[#666A75]">Subject:</span>
                  <span className="text-[#141619]">[TEST] {draft.subject}</span>
                </div>
              </div>

              <div className="rounded-lg border border-[#E7DAB8] bg-[#FCF9F2] p-3 text-xs leading-relaxed text-[#6E4B10]">
                Clicking confirm will open your default email app via a prefilled <code>mailto:</code> link and log this action as a <strong>test-send handoff</strong> in your outreach pipeline. It does <strong>not</strong> send an email automatically or contact the founder.
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#2C303A]">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#CFCBC0] accent-[#0D6E6E]"
                />
                <span>
                  I understand this is a test handoff to <strong>{userEmail}</strong> and not an actual founder delivery.
                </span>
              </label>
            </>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E6E4DD] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E6E4DD] bg-white px-3.5 py-2 text-xs font-medium text-[#373B47] hover:bg-[#F5F4F0]"
          >
            Cancel
          </button>
          {hasValidUserEmail && (
            <button
              type="button"
              disabled={!confirmed || busy}
              onClick={() => onConfirmTestSend(userEmail)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{busy ? 'Recording handoff...' : 'Confirm & open mail client'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
