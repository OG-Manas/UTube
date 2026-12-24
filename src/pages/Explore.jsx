import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Loader2,
  AlertCircle,
  KeyRound,
  Plus,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import CategoryBar from '../components/CategoryBar';
import VideoGrid from '../components/VideoGrid';
import { hasYouTubeAccess, searchYouTubeVideos } from '../services/youtube';

export default function Explore({
  categories,
  playlists,
  savedIds,
  apiKey,
  videoLanguage = 'both',
  onPlay,
  onSave,
  onRemove,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
  onOpenImportModal,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [customQuery, setCustomQuery] = useState(initialQuery);
  const [order, setOrder] = useState('relevance');
  const [duration, setDuration] = useState('any');
  const [langFilter, setLangFilter] = useState(videoLanguage);
  const [results, setResults] = useState([]);
  const [nextPageToken, setNextPageToken] = useState('');
  const [prevPageToken, setPrevPageToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const urlCat = searchParams.get('category');
  const urlQ = searchParams.get('q');
  const [prevUrlParams, setPrevUrlParams] = useState(`${urlCat || ''}|${urlQ || ''}`);
  const currentUrlParams = `${urlCat || ''}|${urlQ || ''}`;
  if (currentUrlParams !== prevUrlParams) {
    setPrevUrlParams(currentUrlParams);
    if (urlCat) setSelectedCategory(urlCat);
    if (urlQ !== null) setCustomQuery(urlQ);
  }

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  const runSearch = useCallback(
    async (pageToken = '', forceRefresh = false) => {
      if (!hasYouTubeAccess(apiKey)) return;
      setLoading(true);
      setError('');

      const parts = [];
      if (customQuery.trim()) parts.push(customQuery.trim());
      if (activeCategoryObj) {
        parts.push(activeCategoryObj.name);
      }
      if (
        selectedSubcategory &&
        !activeCategoryObj?.name.toLowerCase().includes(selectedSubcategory.toLowerCase()) &&
        !selectedSubcategory.toLowerCase().includes((activeCategoryObj?.name || '').toLowerCase())
      ) {
        parts.push(selectedSubcategory);
      }
      if (parts.length === 0) parts.push('educational lecture');

      try {
        const res = await searchYouTubeVideos({
          apiKey,
          query: parts.join(' '),
          maxResults: 50,
          order,
          videoDuration: duration,
          videoLanguage: langFilter,
          pageToken,
          forceRefresh,
        });
        setResults(res.videos);
        setNextPageToken(res.nextPageToken);
        setPrevPageToken(res.prevPageToken);
      } catch (err) {
        setError(err.message);
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [apiKey, customQuery, selectedSubcategory, activeCategoryObj, order, duration, langFilter]
  );

  useEffect(() => {
    if (!hasYouTubeAccess(apiKey)) return;
    const id = requestAnimationFrame(() => {
      runSearch('');
    });
    return () => cancelAnimationFrame(id);
  }, [apiKey, runSearch]);

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setSelectedSubcategory('');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (catId === 'all') next.delete('category');
      else next.set('category', catId);
      return next;
    });
  };

  return (
    <div className="space-y-6 pb-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            Explore
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Focused YouTube Data API v3 discovery across your selected disciplines.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {apiKey && (
            <button
              type="button"
              onClick={() => runSearch('', true)}
              disabled={loading}
              title="Refresh results from YouTube (bypasses 30-min cache)"
              className="px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] disabled:opacity-40 text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
          <button
            type="button"
            onClick={onOpenImportModal}
            className="px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[var(--accent-editorial)]" />
            Import URL
          </button>
        </div>
      </div>

      <CategoryBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategorySelect}
      />

      {/* Subcategory Chips */}
      {activeCategoryObj?.subcategories?.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedSubcategory('')}
            className={`px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer ${
              selectedSubcategory === ''
                ? 'bg-[var(--accent-editorial)] text-[var(--invert-fg)] font-medium'
                : 'border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All {activeCategoryObj.name}
          </button>
          {activeCategoryObj.subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubcategory(sub)}
              className={`px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                selectedSubcategory === sub
                  ? 'bg-[var(--accent-editorial)] text-[var(--invert-fg)] font-medium'
                  : 'border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Quiet Inline Filter Bar */}
      <div className="flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center py-3 border-y border-[var(--border-hairline)]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch('');
          }}
          className="flex-1 flex gap-2"
        >
          <input
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder="Query YouTube (e.g. 'Transformer attention mechanism')…"
            className="flex-1 bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
          />
          <button
            type="submit"
            disabled={!apiKey || loading}
            className="px-4 py-2 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 disabled:opacity-40 text-xs sm:text-sm font-medium text-[var(--invert-fg)] cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            aria-label="Sort order"
            className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="relevance">Relevance</option>
            <option value="date">Upload Date</option>
            <option value="viewCount">View Count</option>
            <option value="rating">Rating</option>
          </select>

          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            aria-label="Duration filter"
            className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="any">Any Duration</option>
            <option value="short">Short (&lt; 4 min)</option>
            <option value="medium">Medium (4–20 min)</option>
            <option value="long">Long (&gt; 20 min)</option>
          </select>

          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            aria-label="Video language filter"
            className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="both">Hindi &amp; English</option>
            <option value="en">English Only</option>
            <option value="hi">Hindi Only</option>
          </select>
        </div>
      </div>

      {/* API / Proxy Missing Screen */}
      {!hasYouTubeAccess(apiKey) ? (
        <div className="py-12 px-6 border-b border-[var(--border-hairline)] text-center max-w-xl mx-auto space-y-3">
          <KeyRound className="w-6 h-6 text-[var(--accent-editorial)] mx-auto" />
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            YouTube Discovery Not Configured
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            UTube uses the official YouTube Data API v3 for live search and never displays
            synthetic results. Configure your Backend Proxy URL (or API key) in Settings, or import any video URL manually.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/settings"
              className="px-4 py-2 rounded-full bg-[var(--invert-bg)] hover:opacity-90 text-xs font-medium text-[var(--invert-fg)]"
            >
              API Settings
            </Link>
            <button
              type="button"
              onClick={onOpenImportModal}
              className="px-4 py-2 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Import URL
            </button>
          </div>
        </div>
      ) : (
        <>
          {error && (
            <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16 text-[var(--text-secondary)] gap-2 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-editorial)]" />
              Searching YouTube…
            </div>
          ) : (
            <VideoGrid
              videos={results}
              categories={categories}
              playlists={playlists}
              savedIds={savedIds}
              onPlay={onPlay}
              onSave={onSave}
              onRemove={onRemove}
              onToggleWatchLater={onToggleWatchLater}
              onToggleFavourite={onToggleFavourite}
              onToggleWatched={onToggleWatched}
              onAddToPlaylist={onAddToPlaylist}
            />
          )}

          {(prevPageToken || nextPageToken) && !loading && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={!prevPageToken}
                onClick={() => runSearch(prevPageToken)}
                className="px-4 py-2 rounded-full border border-[var(--border-hairline)] hover:bg-[var(--hover-wash)] disabled:opacity-35 text-xs font-medium text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={!nextPageToken}
                onClick={() => runSearch(nextPageToken)}
                className="px-4 py-2 rounded-full border border-[var(--border-hairline)] hover:bg-[var(--hover-wash)] disabled:opacity-35 text-xs font-medium text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
