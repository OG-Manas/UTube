import { useState, useMemo } from 'react';
import { ExternalLink, ShieldCheck, AlertTriangle } from 'lucide-react';
import { EDUCATION_NEWS_ITEMS, NEWS_CATEGORIES } from '../services/educationNews';

export default function EducationNews() {
  const [selectedCat, setSelectedCat] = useState('All');
  const [officialOnly, setOfficialOnly] = useState(true);

  const items = useMemo(() => {
    return EDUCATION_NEWS_ITEMS.filter((item) => {
      if (officialOnly && !item.isOfficial) return false;
      if (selectedCat !== 'All' && item.category !== selectedCat) return false;
      return true;
    });
  }, [selectedCat, officialOnly]);

  return (
    <div className="space-y-6 pb-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            Education News & Official Notices
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Direct portals for CBSE, NCERT, NTA, UGC, HBCSE, and State Boards.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 rounded-full cursor-pointer self-start">
          <input
            type="checkbox"
            checked={officialOnly}
            onChange={(e) => setOfficialOnly(e.target.checked)}
            className="accent-[var(--accent-editorial)]"
          />
          Official Sources Only
        </label>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {NEWS_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedCat === cat
                ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className="text-xs text-[var(--text-secondary)] flex items-center gap-2 py-2 border-y border-[var(--border-hairline)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent-editorial)] shrink-0" />
        UTube distinguishes official board/agency announcements from YouTube commentary and rumours.
      </p>

      {/* Editorial Dispatch List */}
      <div className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
        {items.map((item) => (
          <article
            key={item.id}
            className="py-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2.5 flex-wrap text-xs">
                <span className="text-[var(--text-secondary)]">{item.category}</span>
                <span className="text-[var(--text-muted)]">·</span>
                <span className="tabular-nums text-[var(--text-secondary)]">{item.date}</span>
                <span className="text-[var(--text-muted)]">·</span>
                {item.isOfficial ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Official Source
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Commentary
                  </span>
                )}
              </div>

              <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)] leading-snug">
                {item.headline}
              </h2>

              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {item.summary}
              </p>

              <p className="text-xs text-[var(--text-secondary)] pt-1">{item.source}</p>
            </div>

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] shrink-0 transition-colors"
            >
              Official Portal <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-editorial)]" />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
