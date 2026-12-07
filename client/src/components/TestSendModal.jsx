import { useEffect, useMemo, useState } from 'react';
import { Mail, ExternalLink, X, AlertTriangle, RefreshCw, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildGmailComposeUrl, buildMailtoUrl } from '../lib/emailLinks.js';

export function TestSendModal({ isOpen, onClose, userEmail, draft, onRecordHandoff, busy }) {
  const [confirmed, setConfirmed] = useState(false);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [copiedLongBody, setCopiedLongBody] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfirmed(false);
      setPopupBlocked(false);
      setCopiedLongBody(false);
    }
  }, [isOpen]);

  const cleanEmail = String(userEmail || '').trim();
  const hasValidUserEmail = Boolean(cleanEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail));
  const hasSubject = Boolean(draft?.subject?.trim());
  const hasBody = Boolean(draft?.body?.trim());

  const gmailUrl = useMemo(() => {
    if (!hasValidUserEmail || !draft) return '';
    return buildGmailComposeUrl({
      to: cleanEmail,
      subject: draft.subject,
      body: draft.body,
    });
  }, [hasValidUserEmail, cleanEmail, draft]);

  const mailtoUrl = useMemo(() => {
    if (!hasValidUserEmail || !draft) return '';
    return buildMailtoUrl({
      to: cleanEmail,
      subject: draft.subject,
      body: draft.body,
    });
  }, [hasValidUserEmail, cleanEmail, draft]);

  if (!isOpen || !draft) return null;

  const isLongUrl = gmailUrl.length > 2000;

  const attemptOpenGmail = () => {
    if (!hasValidUserEmail || !hasSubject || !hasBody || !confirmed) return;

    // Open synchronously inside the user's click event to avoid popup blockers
    const win = window.open(gmailUrl, '_blank');
    if (win) {
      try {
        win.opener = null;
      } catch {
        // Ignore cross-origin opener assignment restrictions
      }
    }

    const blocked = !win || win.closed || typeof win.closed === 'undefined';
    if (blocked) {
      setPopupBlocked(true);
      return;
    }

    setPopupBlocked(false);
    onRecordHandoff(cleanEmail, 'gmail');
  };

  const handleFallbackMailto = async () => {
    if (!hasValidUserEmail || !hasSubject || !hasBody || !confirmed) return;
    await onRecordHandoff(cleanEmail, 'mailto');
    window.location.href = mailtoUrl;
  };

  const handleCopyBody = async () => {
    try {
      await navigator.clipboard.writeText(draft.body);
      setCopiedLongBody(true);
    } catch {
      setCopiedLongBody(false);
    }
  };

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
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EBF4F3] text-[#0D6E6E]">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 id="test-send-title" className="text-base font-semibold text-[#141619]">
                Open in Gmail
              </h2>
              <p className="text-xs text-[#666A75]">
                Prepare a test draft addressed to your own inbox.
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
                    Save your email address in your profile before opening a test draft in Gmail.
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
          ) : !hasSubject || !hasBody ? (
            <div className="rounded-lg border border-[#F2CFC7] bg-[#FDF0ED] p-4 text-xs text-[#8B2E1E]">
              Both subject and email body are required before opening a compose window.
            </div>
          ) : (
            <>
              <div className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] p-3.5 text-xs">
                <div className="grid grid-cols-[84px_1fr] gap-y-2">
                  <span className="font-medium text-[#666A75]">Recipient:</span>
                  <span className="font-mono font-medium text-[#141619]">
                    {cleanEmail} <span className="text-[#0D6E6E]">(your saved email)</span>
                  </span>
                  <span className="font-medium text-[#666A75]">Subject:</span>
                  <span className="break-words text-[#141619]">{draft.subject}</span>
                </div>
              </div>

              {isLongUrl && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E7DAB8] bg-[#FCF9F2] p-3 text-xs text-[#6E4B10]">
                  <span>
                    Long email detected. If Gmail truncates part of the body, copy it here and paste directly.
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyBody}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#DFC994] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6E4B10] hover:bg-[#FAF6EA]"
                  >
                    <Copy className="h-3 w-3" />
                    <span>{copiedLongBody ? 'Copied' : 'Copy body'}</span>
                  </button>
                </div>
              )}

              {popupBlocked ? (
                <div className="rounded-lg border border-[#F2CFC7] bg-[#FDF0ED] p-3.5 text-xs text-[#8B2E1E] space-y-2.5">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">Browser blocked the Gmail tab</p>
                      <p className="mt-0.5 leading-relaxed">
                        Allow pop-ups for this site and retry opening Gmail, or open the draft in your default email application instead.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={attemptOpenGmail}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0D6E6E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0A5757]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retry Gmail</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleFallbackMailto}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#8B2E1E]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#8B2E1E] hover:bg-[#FAF5F4]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Use default email app (mailto:)</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#E6E4DD] bg-white p-3 text-xs leading-relaxed text-[#4A4E59]">
                  This opens Gmail in a new tab with your message prefilled for{' '}
                  <strong className="text-[#141619]">{cleanEmail}</strong>. If you are not signed in,
                  Gmail will ask you to sign in first. Review your draft and click Send inside Gmail when ready.
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#2C303A]">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#CFCBC0] accent-[#0D6E6E]"
                />
                <span>
                  Open test compose preview addressed to <strong>{cleanEmail}</strong>.
                </span>
              </label>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E6E4DD] pt-4">
          {hasValidUserEmail && hasSubject && hasBody ? (
            <button
              type="button"
              disabled={!confirmed || busy}
              onClick={handleFallbackMailto}
              className="text-xs font-medium text-[#5A5D6A] hover:text-[#141619] hover:underline disabled:cursor-not-allowed disabled:opacity-40"
            >
              Use default email app instead
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E6E4DD] bg-white px-3.5 py-2 text-xs font-medium text-[#373B47] hover:bg-[#F5F4F0]"
            >
              Cancel
            </button>
            {hasValidUserEmail && hasSubject && hasBody && (
              <button
                type="button"
                disabled={!confirmed || busy}
                onClick={attemptOpenGmail}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{busy ? 'Preparing...' : 'Open in Gmail'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
