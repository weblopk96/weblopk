import React, { useEffect, useState } from 'react';
import { ExternalLink, Globe, ShieldAlert } from 'lucide-react';

// Porn or gambling domain/keyword filters
const BLOCKED_DOMAINS = [
  'pornhub',
  'xvideos',
  'xnxx',
  'redtube',
  'youporn',
  'brazzers',
  'xhamster',
  'chaturbate',
  'onlyfans',
  'spankbang',
  'eporner',
  'tube8',
  'hentai',
  'nsfw',
  'porn',
  'xxx',
  'adult',
  'sex',
  'bet365',
  '1xbet',
  'betway',
  'draftkings',
  'fanduel',
  'stake.com',
  'roobet',
  'pokerstars',
  '888casino',
  'betmgm',
  'bovada',
  'casino',
  'poker',
  'gambling',
  'slots',
  'sportsbook',
  'lottery',
];

export function isRestrictedLink(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr.trim());
    const lower = `${parsed.hostname}${parsed.pathname}`.toLowerCase();
    return BLOCKED_DOMAINS.some((term) => lower.includes(term));
  } catch {
    const lower = urlStr.toLowerCase();
    return BLOCKED_DOMAINS.some((term) => lower.includes(term));
  }
}

export function containsRestrictedLink(text: string): boolean {
  const urls = text.match(/(https?:\/\/[^\s]+)/gi) || [];
  return urls.some((u) => isRestrictedLink(u));
}

interface LinkMetadata {
  blocked?: boolean;
  reason?: string;
  url?: string;
  hostname?: string;
  title?: string;
  description?: string;
  image?: string;
  favicon?: string;
}

const PREVIEW_CACHE = new Map<string, LinkMetadata>();

interface LinkPreviewProps {
  url: string;
}

export const LinkPreview: React.FC<LinkPreviewProps> = ({ url }) => {
  let initialHostname = url;
  try {
    initialHostname = new URL(url).hostname;
  } catch {
    // fallback
  }

  const clientBlocked = isRestrictedLink(url);
  const [meta, setMeta] = useState<LinkMetadata | null>(() => {
    if (clientBlocked) {
      return {
        blocked: true,
        reason: 'Adult content or gambling site links are strictly prohibited.',
      };
    }
    return PREVIEW_CACHE.get(url) ?? null;
  });
  const [loading, setLoading] = useState<boolean>(!clientBlocked && !PREVIEW_CACHE.has(url));

  useEffect(() => {
    if (clientBlocked) {
      setMeta({
        blocked: true,
        reason: 'Adult content or gambling site links are strictly prohibited.',
      });
      setLoading(false);
      return;
    }

    const cached = PREVIEW_CACHE.get(url);
    if (cached) {
      setMeta(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch(`/api/link-preview?url=${encodeURIComponent(url)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LinkMetadata | null) => {
        if (cancelled) return;
        const resolved: LinkMetadata = data ?? {
          blocked: false,
          url,
          hostname: initialHostname,
          title: initialHostname,
          description: url,
        };
        PREVIEW_CACHE.set(url, resolved);
        setMeta(resolved);
      })
      .catch(() => {
        if (cancelled) return;
        setMeta({
          blocked: false,
          url,
          hostname: initialHostname,
          title: initialHostname,
          description: url,
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [url, clientBlocked, initialHostname]);

  if (clientBlocked || meta?.blocked) {
    return (
      <div className="mt-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 flex items-center gap-2.5">
        <ShieldAlert size={18} className="text-rose-600 shrink-0" />
        <div>
          <p className="font-bold">Restricted Link Blocked</p>
          <p className="text-[11px] text-rose-700">
            {meta?.reason || 'Adult content or gambling site links are strictly prohibited.'}
          </p>
        </div>
      </div>
    );
  }

  const displayHost = meta?.hostname || initialHostname;
  const displayTitle = meta?.title || displayHost;
  const displayDesc = meta?.description;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2.5 block overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xs hover:border-blue-300 hover:bg-slate-50 transition-colors"
    >
      {meta?.image && (
        <div className="h-32 w-full overflow-hidden border-b border-slate-200 bg-slate-100">
          <img
            src={meta.image}
            alt={displayTitle}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="p-3">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
          <div className="flex items-center gap-1.5 min-w-0">
            {meta?.favicon ? (
              <img
                src={meta.favicon}
                alt=""
                className="h-3.5 w-3.5 rounded-xs shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <Globe size={13} className="text-blue-600 shrink-0" />
            )}
            <span className="font-semibold uppercase tracking-wider text-[10px] text-blue-700 truncate">
              {displayHost}
            </span>
          </div>
          <ExternalLink size={12} className="shrink-0 text-slate-400" />
        </div>
        <p className="font-display text-xs font-bold text-slate-900 line-clamp-1">
          {loading ? `Loading preview for ${displayHost}...` : displayTitle}
        </p>
        {displayDesc && displayDesc !== url && (
          <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2 leading-snug">
            {displayDesc}
          </p>
        )}
        <p className="mt-1 text-[10px] text-blue-600 truncate">{url}</p>
      </div>
    </a>
  );
};
