import React from 'react';
import { ExternalLink, Globe, ShieldAlert } from 'lucide-react';

// Porn or gambling keyword filters
const BLOCKED_DOMAINS = [
  'pornhub', 'xvideos', 'xnxx', 'redtube', 'brazzers', 'adult', 'sex', 'casino', 'bet365', 'poker', 'gambling', 'slot', 'lottery', '1xbet', 'betway'
];

export function isRestrictedLink(urlStr: string): boolean {
  try {
    const lower = urlStr.toLowerCase();
    return BLOCKED_DOMAINS.some((term) => lower.includes(term));
  } catch {
    return false;
  }
}

interface LinkPreviewProps {
  url: string;
}

export const LinkPreview: React.FC<LinkPreviewProps> = ({ url }) => {
  let hostname = url;
  try {
    const parsed = new URL(url);
    hostname = parsed.hostname;
  } catch {
    // fallback
  }

  const restricted = isRestrictedLink(url);

  if (restricted) {
    return (
      <div className="mt-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 flex items-center gap-2.5">
        <ShieldAlert size={18} className="text-rose-600 shrink-0" />
        <div>
          <p className="font-bold">Content Blocked</p>
          <p className="text-[11px] text-rose-700">Adult content or gambling site links are strictly prohibited.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-2.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3 hover:bg-slate-100 transition-colors">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
        <Globe size={14} className="text-blue-600 shrink-0" />
        <span className="font-semibold uppercase tracking-wider text-[10px] text-blue-700">{hostname}</span>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="font-display text-xs font-bold text-slate-900 hover:text-blue-600 flex items-center justify-between gap-2 break-all"
      >
        <span className="truncate">{url}</span>
        <ExternalLink size={13} className="shrink-0 text-slate-400" />
      </a>
    </div>
  );
};
