import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, ArrowLeft, Trash2 } from 'lucide-react';
import PlaylistCard from '../components/PlaylistCard';
import VideoGrid from '../components/VideoGrid';

export default function Playlists({
  videos,
  playlists,
  categories,
  savedIds,
  onPlay,
  onSave,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
  onCreatePlaylist,
  onDeletePlaylist,
  onRemoveFromPlaylist,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState(searchParams.get('id') || '');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) setSelectedId(id);
  }, [searchParams]);

  const activePlaylist = playlists.find((p) => p.id === selectedId);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const pl = onCreatePlaylist(newName, newDesc);
    setNewName('');
    setNewDesc('');
    if (pl) {
      setSelectedId(pl.id);
      setSearchParams({ id: pl.id });
    }
  };

  if (activePlaylist) {
    const plVideos = videos.filter((v) =>
      activePlaylist.videoIds.includes(v.videoId || v.id)
    );

    return (
      <div className="space-y-6 pb-14">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedId('');
                setSearchParams({});
              }}
              aria-label="Back to playlists"
              className="p-2 rounded-full border border-[var(--border-hairline)] hover:bg-[var(--hover-wash)] text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-editorial text-2xl font-medium text-[var(--text-primary)]">
                {activePlaylist.name}
              </h1>
              {activePlaylist.description && (
                <p className="text-xs text-[var(--text-secondary)]">{activePlaylist.description}</p>
              )}
            </div>
          </div>

          {!activePlaylist.isSystem && (
            <button
              type="button"
              onClick={() => {
                onDeletePlaylist(activePlaylist.id);
                setSelectedId('');
                setSearchParams({});
              }}
              className="px-3 py-1.5 rounded-full border border-rose-500/25 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Collection
            </button>
          )}
        </div>

        <VideoGrid
          videos={plVideos}
          categories={categories}
          playlists={playlists}
          savedIds={savedIds}
          onPlay={onPlay}
          onSave={onSave}
          onRemove={(vid) => onRemoveFromPlaylist(vid, activePlaylist.id)}
          onToggleWatchLater={onToggleWatchLater}
          onToggleFavourite={onToggleFavourite}
          onToggleWatched={onToggleWatched}
          onAddToPlaylist={onAddToPlaylist}
          emptyTitle="This collection is empty"
          emptyDescription="Add videos using the options menu on any video or inside the player."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-14">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
          Collections & Playlists
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
          Organise study tracks, courses, and research topics into focused collections.
        </p>
      </div>

      {/* Create Playlist Form */}
      <form
        onSubmit={handleCreate}
        className="flex flex-col md:flex-row md:flex-wrap gap-2.5 py-3 border-b border-[var(--border-hairline)]"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New collection name (e.g. 'LLM Systems')"
          className="flex-1 min-w-0 bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
        />
        <input
          type="text"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Short description (optional)"
          className="flex-1 min-w-0 bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 text-xs sm:text-sm font-medium text-[var(--invert-fg)] flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Create Collection
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-7">
        {playlists.map((pl) => (
          <PlaylistCard
            key={pl.id}
            playlist={pl}
            videos={videos}
            onOpen={(p) => {
              setSelectedId(p.id);
              setSearchParams({ id: p.id });
            }}
            onDelete={onDeletePlaylist}
          />
        ))}
      </div>
    </div>
  );
}
