import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.jsx';

export function ToastContainer() {
  const { toasts, dismissToast } = useWorkspace();
  if (!toasts.length) return null;

  return (
    <div
      className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const isError = t.type === 'error';
        const isInfo = t.type === 'info';
        const Icon = isError ? AlertCircle : isInfo ? Info : CheckCircle2;
        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs shadow-lg ${
              isError
                ? 'border-[#F2CFC7] bg-[#FDF0ED] text-[#8B2E1E]'
                : isInfo
                  ? 'border-[#D2DCE9] bg-[#F4F7FB] text-[#233F63]'
                  : 'border-[#C6E0DC] bg-white text-[#141619]'
            }`}
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                isError ? 'text-[#9B3B2B]' : isInfo ? 'text-[#30527D]' : 'text-[#0D6E6E]'
              }`}
            />
            <div className="flex-1 leading-relaxed">
              {t.title && <p className="font-semibold text-[#141619]">{t.title}</p>}
              {t.message && <p className={t.title ? 'mt-0.5 text-[#373B47]' : ''}>{t.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 text-[#666A75] hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
