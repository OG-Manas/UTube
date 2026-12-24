import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  Plus,
  Loader2,
  AlertCircle,
  Play,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import CategoryBar from '../components/CategoryBar';
import VideoGrid from '../components/VideoGrid';
import PlaylistCard from '../components/PlaylistCard';
import { hasYouTubeAccess, searchYouTubeVideos } from '../services/youtube';

export default function Home({
  videos,
  playlists,
  categories,
  savedIds,
  apiKey,
  videoLanguage = 'both',
  searchQuery,
  onPlay,
  onSave,
  onRemove,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
  onOpenImportModal,
}) {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [recommended, setRecommended] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [apiError, setApiError] = useState('');

  const filteredLibrary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((v) => {
      if (selectedCategory !== 'all' && v.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        v.title?.toLowerCase().includes(q) ||
        v.channelTitle?.toLowerCase().includes(q) ||
        v.notes?.toLowerCase().includes(q) ||
        v.subcategory?.toLowerCase().includes(q)
      );
    });
  }, [videos, selectedCategory, searchQuery]);

  const continueWatching = useMemo(
    () =>
      filteredLibrary
        .filter((v) => v.lastWatchedAt && !v.watched)
        .sort((a, b) => new Date(b.lastWatchedAt) - new Date(a.lastWatchedAt))
        .slice(0, 4),
    [filteredLibrary]
  );

  const recentlyAdded = useMemo(
    () =>
      [...filteredLibrary]
        .sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0))
        .slice(0, 16),
    [filteredLibrary]
  );

  const fetchRecs = useCallback(
    async (forceRefresh = false) => {
      if (!hasYouTubeAccess(apiKey)) {
        setRecommended([]);
        return;
      }

      setLoadingRecs(true);
      setApiError('');
      try {
        const visibleCats = categories.filter((c) => c.visible !== false);
        const targetCat =
          selectedCategory === 'all'
            ? visibleCats[0]
            : visibleCats.find((c) => c.id === selectedCategory) || visibleCats[0];

        const queryTerm = searchQuery.trim()
          ? searchQuery.trim()
          : targetCat
            ? `${targetCat.name} ${targetCat.subcategories?.[0] || ''} lecture`
            : 'computer science lecture';

        const res = await searchYouTubeVideos({
          apiKey,
          query: queryTerm,
          maxResults: 50,
          order: 'relevance',
          videoLanguage,
          forceRefresh,
        });
        setRecommended(res.videos);
      } catch (err) {
        setApiError(err.message);
        setRecommended([]);
      } finally {
        setLoadingRecs(false);
      }
    },
    [apiKey, selectedCategory, categories, searchQuery, videoLanguage]
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fetchRecs(false);
    });
    return () => cancelAnimationFrame(id);
  }, [fetchRecs]);

  const videoCardProps = {
    categories,
    playlists,
    savedIds,
    onPlay,
    onSave,
    onRemove,
    onToggleWatchLater,
    onToggleFavourite,
    onToggleWatched,
    onAddToPlaylist,
  };

  // Pick lead spotlight video (first recommended if live, else first saved)
  const leadVideo = recommended[0] || recentlyAdded[0] || null;
  const remainingRecommended = recommended.slice(1);
  const remainingRecent = recommended.length > 0 ? recentlyAdded : recentlyAdded.slice(1);

  return (
    <div className="space-y-9 pb-14">
      {/* Category Navigation Strip */}
      <div className="sticky top-14 z-20 bg-[var(--surface-ground)]/95 backdrop-blur-sm py-2.5 -mx-4 px-4 sm:-mx-6 sm:px-6 border-b border-[var(--border-hairline)]">
        <CategoryBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </div>

      {/* Quiet API Notice Bar when neither proxy nor API key is configured */}
      {!hasYouTubeAccess(apiKey) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-4 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)]">
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <KeyRound className="w-4 h-4 text-[var(--accent-editorial)] shrink-0" />
            <span>
              Set your YouTube Proxy URL (or API key) in Settings for live discovery, or import any video URL directly.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenImportModal}
              className="px-3 py-1.5 rounded-full bg-[var(--invert-bg)] hover:opacity-90 text-xs font-medium text-[var(--invert-fg)] flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Import URL
            </button>
            <Link
              to="/settings"
              className="px-3 py-1.5 rounded-full border border-[var(--border-hairline)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
            >
              API Settings
            </Link>
          </div>
        </div>
      )}

      {/* Editorial Spotlight (Lead Video) */}
      {leadVideo && !loadingRecs && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-8 border-b border-[var(--border-hairline)]">
          <div
            onClick={() => onPlay(leadVideo)}
            className="lg:col-span-7 relative aspect-video rounded-lg overflow-hidden bg-[var(--surface-elevated)] ring-1 ring-[var(--thumb-ring)] group cursor-pointer"
          >
            <img
              src={leadVideo.thumbnail}
              alt={leadVideo.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <span className="w-10 h-10 rounded-full bg-[var(--accent-editorial)] text-[var(--invert-fg)] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </span>
              {leadVideo.duration && (
                <span className="px-2 py-0.5 rounded bg-[var(--surface-ground)]/85 text-xs font-medium text-[var(--text-primary)] tabular-nums">
                  {leadVideo.duration}
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2 text-xs text-[var(--accent-editorial)]">
              <span>
                {categories.find((c) => c.id === leadVideo.categoryId)?.name || 'Featured'}
              </span>
              {leadVideo.subcategory && (
                <>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-secondary)]">{leadVideo.subcategory}</span>
                </>
              )}
            </div>

            <h1
              onClick={() => onPlay(leadVideo)}
              className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)] leading-tight cursor-pointer hover:text-[var(--accent-editorial)] transition-colors"
            >
              {leadVideo.title}
            </h1>

            <p className="text-xs text-[var(--text-secondary)]">{leadVideo.channelTitle}</p>

            {leadVideo.description && (
              <p className="text-sm text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
                {leadVideo.description}
              </p>
            )}

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onPlay(leadVideo)}
                className="px-4 py-2 rounded-full bg-[var(--invert-bg)] hover:opacity-90 text-xs font-medium text-[var(--invert-fg)] flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Watch Now
              </button>
              <button
                type="button"
                onClick={() =>
                  savedIds.has(leadVideo.videoId || leadVideo.id)
                    ? onRemove(leadVideo.videoId || leadVideo.id)
                    : onSave(leadVideo)
                }
                className="px-4 py-2 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
              >
                {savedIds.has(leadVideo.videoId || leadVideo.id) ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5 text-[var(--accent-editorial)]" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    Save
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Recommended Videos (Live from YouTube Data API v3) */}
      {apiKey && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2">
            <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
              Recommended for Your Interests
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fetchRecs(true)}
                disabled={loadingRecs}
                title="Refresh results from YouTube (bypasses 30-min cache)"
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className={`w-3 h-3 ${loadingRecs ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <Link
                to={`/explore${selectedCategory !== 'all' ? `?category=${selectedCategory}` : ''}`}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent-editorial)] flex items-center gap-1 transition-colors"
              >
                Explore all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {apiError && (
            <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {loadingRecs ? (
            <div className="flex items-center justify-center py-14 text-[var(--text-secondary)] gap-2 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-editorial)]" />
              Fetching curated videos from YouTube…
            </div>
          ) : (
            <VideoGrid
              videos={remainingRecommended}
              {...videoCardProps}
              emptyTitle="No recommendations returned"
              emptyDescription="Try selecting another category or refining your search in Explore."
            />
          )}
        </section>
      )}

      {/* Continue Watching */}
      {continueWatching.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2">
            <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
              Continue Watching
            </h2>
          </div>
          <VideoGrid videos={continueWatching} {...videoCardProps} />
        </section>
      )}

      {/* Recently Added */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2">
          <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
            Personal Archive
          </h2>
          {videos.length > 0 && (
            <Link
              to="/library"
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent-editorial)] flex items-center gap-1 transition-colors"
            >
              View library ({videos.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
        <VideoGrid
          videos={remainingRecent}
          {...videoCardProps}
          emptyTitle="Your personal archive is empty"
          emptyDescription="Import a YouTube URL from the header or configure your YouTube API key to start curating focused videos."
        />
      </section>

      {/* Personal Playlists */}
      {playlists.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2">
            <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
              Collections & Playlists
            </h2>
            <Link
              to="/playlists"
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent-editorial)] flex items-center gap-1 transition-colors"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-7">
            {playlists.slice(0, 4).map((pl) => (
              <PlaylistCard
                key={pl.id}
                playlist={pl}
                videos={videos}
                onOpen={(p) => navigate(`/playlists?id=${p.id}`)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
