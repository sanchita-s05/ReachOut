const TINTS = [
  'bg-[#E6F1F1] text-[#0D6E6E] border-[#C5DFDF]',
  'bg-[#F3EFE6] text-[#7A5414] border-[#E4D9C3]',
  'bg-[#EBF0F7] text-[#284B7A] border-[#CFDCEE]',
  'bg-[#EFF3EB] text-[#3B5E2B] border-[#D5E1CA]',
  'bg-[#F5ECEA] text-[#8B3A2B] border-[#E6CFC9]',
];

function hashIndex(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % TINTS.length;
  }
  return Math.abs(hash);
}

export function CompanyMark({ name = '?', size = 'md' }) {
  const words = String(name).trim().split(/\s+/);
  const initials =
    words.length >= 2
      ? `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase()
      : String(name).slice(0, 2).toUpperCase();
  const palette = TINTS[hashIndex(name)];

  const dims =
    size === 'lg'
      ? 'h-12 w-12 text-base rounded-xl'
      : size === 'sm'
        ? 'h-8 w-8 text-xs rounded-lg'
        : 'h-10 w-10 text-sm rounded-lg';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border font-semibold tracking-tight ${palette} ${dims}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function ReachoutLogo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D6E6E] text-white shadow-xs">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M5 12h14" strokeLinecap="round" />
          <path d="M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {!compact && (
        <span className="text-[17px] font-semibold tracking-tight text-[#141619]">
          Reachout
        </span>
      )}
    </div>
  );
}
