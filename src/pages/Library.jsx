import { useState, useMemo } from 'react';
import { Plus, Search, LayoutGrid, List, Play, FileText, Trash2 } from 'lucide-react';
import VideoGrid from '../components/VideoGrid';

export default function Library({
  videos,
  playlists,
  categories,
  savedIds,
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
  const [localQuery, setLocalQuery] = useState('');
  const [tab, setTab] = useState('all'); // 'all' | 'recent' | 'completed' | 'notes'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'index'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const channels = useMemo(() => {
    const set = new Set(videos.map((v) => v.channelTitle).filter(Boolean));
    return Array.from(set).sort();
  }, [videos]);

  const filtered = useMemo(() => {
    const q = (localQuery || searchQuery || '').trim().toLowerCase();

    let list = videos.filter((v) => {
      if (tab === 'recent' && !v.lastWatchedAt) return false;
      if (tab === 'completed' && !v.watched) return false;
      if (tab === 'notes' && !v.notes?.trim()) return false;

      if (categoryFilter !== 'all' && v.categoryId !== categoryFilter) return false;
      if (channelFilter !== 'all' && v.channelTitle !== channelFilter) return false;
      if (statusFilter === 'watched' && !v.watched) return false;
      if (statusFilter === 'unwatched' && v.watched) return false;

      if (!q) return true;
      const catName = categories.find((c) => c.id === v.categoryId)?.name || '';
      const acad = v.academicMeta || {};
      return (
        v.title?.toLowerCase().includes(q) ||
        v.channelTitle?.toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q) ||
        v.subcategory?.toLowerCase().includes(q) ||
        v.notes?.toLowerCase().includes(q) ||
        acad.classLevel?.toLowerCase().includes(q) ||
        acad.board?.toLowerCase().includes(q) ||
        acad.subject?.toLowerCase().includes(q) ||
        acad.chapter?.toLowerCase().includes(q) ||
        acad.topic?.toLowerCase().includes(q)
      );
    });

    if (tab === 'recent') {
      list = [...list].sort(
        (a, b) => new Date(b.lastWatchedAt || 0) - new Date(a.lastWatchedAt || 0)
      );
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0));
    } else if (sortBy === 'oldest') {
      list = [...list].sort((a, b) => new Date(a.addedAt || 0) - new Date(b.addedAt || 0));
    } else if (sortBy === 'title') {
      list = [...list].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return list;
  }, [
    videos,
    localQuery,
    searchQuery,
    tab,
    categoryFilter,
    channelFilter,
    statusFilter,
    sortBy,
    categories,
  ]);

  const tabs = [
    { id: 'all', label: `All Saved (${videos.length})` },
    { id: 'recent', label: 'Recently Watched' },
    { id: 'completed', label: 'Completed' },
    { id: 'notes', label: 'With Notes' },
  ];

  return (
    <div className="space-y-6 pb-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            Personal Library
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Your local archive of saved lectures, documentaries, and research notes.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-full p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="Grid view"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('index')}
              title="Research index view"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                viewMode === 'index' ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenImportModal}
            className="px-3.5 py-1.5 rounded-full bg-[var(--invert-bg)] hover:opacity-90 text-xs font-medium text-[var(--invert-fg)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add URL
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Quiet Filter Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 py-3 border-y border-[var(--border-hairline)]">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Filter by title, channel, note, class, chapter…"
            className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
        >
          <option value="all">All Channels</option>
          {channels.map((ch) => (
            <option key={ch} value={ch}>
              {ch}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="all">Any Status</option>
            <option value="unwatched">Unwatched</option>
            <option value="watched">Watched</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="flex-1 bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <VideoGrid
          videos={filtered}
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
          emptyTitle="No matching videos in your library"
          emptyDescription="Adjust your filters or import a YouTube URL."
        />
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center border-b border-[var(--border-hairline)]">
          <p className="font-editorial text-lg text-[var(--text-primary)]">No matching entries</p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
          {filtered.map((v) => {
            const cat = categories.find((c) => c.id === v.categoryId);
            return (
              <div
                key={v.videoId || v.id}
                className="py-3.5 flex items-start gap-4 hover:bg-[var(--hover-wash)] px-2 rounded-lg transition-colors"
              >
                <div
                  onClick={() => onPlay(v)}
                  className="relative w-32 sm:w-40 aspect-video rounded-md overflow-hidden bg-[var(--surface-elevated)] ring-1 ring-[var(--thumb-ring)] shrink-0 cursor-pointer group"
                >
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Play className="w-4 h-4 text-white fill-current" />
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <h3
                    onClick={() => onPlay(v)}
                    className="text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-editorial)] cursor-pointer line-clamp-1"
                  >
                    {v.title}
                  </h3>
                  <div className="text-xs text-[var(--text-secondary)] flex items-center flex-wrap gap-x-2">
                    <span className="text-[var(--text-secondary)]">{v.channelTitle}</span>
                    {cat && <span>· {cat.name}</span>}
                    {v.duration && <span className="tabular-nums">· {v.duration}</span>}
                  </div>
                  {v.notes && (
                    <p className="text-xs text-[var(--accent-editorial)]/90 line-clamp-2 flex items-start gap-1.5 pt-1">
                      <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{v.notes}</span>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(v.videoId || v.id)}
                  title="Remove from library"
                  className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-rose-400 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
