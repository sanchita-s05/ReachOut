import { CheckCircle2, HelpCircle, AlertCircle, ShieldAlert } from 'lucide-react';

const DATA_CONFIDENCE_STYLES = {
  'Verified from an official source': {
    cls: 'bg-[#E8F3F1] text-[#0D6E6E] border-[#C6E0DC]',
    icon: CheckCircle2,
  },
  'Supported by a credible secondary source': {
    cls: 'bg-[#EEF2F7] text-[#30527D] border-[#D2DCE9]',
    icon: CheckCircle2,
  },
  'Publicly listed but not independently verified': {
    cls: 'bg-[#F8F3E6] text-[#85580A] border-[#E7DAB8]',
    icon: HelpCircle,
  },
  'Inferred from available evidence': {
    cls: 'bg-[#F6F1EA] text-[#7A5230] border-[#E5D7C6]',
    icon: AlertCircle,
  },
  Unavailable: {
    cls: 'bg-[#F1F0EC] text-[#5C5F66] border-[#DFDDD6]',
    icon: HelpCircle,
  },
  'Needs review': {
    cls: 'bg-[#FDF0ED] text-[#9B3B2B] border-[#F2CFC7]',
    icon: ShieldAlert,
  },
};

const EMAIL_STATUS_STYLES = {
  'Publicly listed': 'bg-[#E8F3F1] text-[#0D6E6E] border-[#C6E0DC]',
  'Domain validated': 'bg-[#EEF2F7] text-[#30527D] border-[#D2DCE9]',
  'Mailbox unconfirmed': 'bg-[#F8F3E6] text-[#85580A] border-[#E7DAB8]',
  Unavailable: 'bg-[#F1F0EC] text-[#5C5F66] border-[#DFDDD6]',
  'User-provided': 'bg-[#F3EFF9] text-[#5A3E85] border-[#DFD5EE]',
  'Needs review': 'bg-[#FDF0ED] text-[#9B3B2B] border-[#F2CFC7]',
};

export function DataConfidenceBadge({ level = 'Unavailable' }) {
  const cfg = DATA_CONFIDENCE_STYLES[level] || DATA_CONFIDENCE_STYLES.Unavailable;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${cfg.cls}`}
      title={`Data source confidence: ${level}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{level}</span>
    </span>
  );
}

export function EmailConfidenceBadge({ status = 'Unavailable' }) {
  const cls = EMAIL_STATUS_STYLES[status] || EMAIL_STATUS_STYLES.Unavailable;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${cls}`}
      title={`Email discovery status: ${status}`}
    >
      <span>Email: {status}</span>
    </span>
  );
}
