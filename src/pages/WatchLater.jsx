import VideoGrid from '../components/VideoGrid';

export default function WatchLater({
  videos,
  playlists,
  categories,
  savedIds,
  onPlay,
  onSave,
  onRemove,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
}) {
  const list = videos.filter((v) => v.isWatchLater);

  return (
    <div className="space-y-6 pb-14">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
          Watch Later
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 tabular-nums">
          {list.length} {list.length === 1 ? 'video' : 'videos'} queued for focused viewing.
        </p>
      </div>

      <VideoGrid
        videos={list}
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
        emptyTitle="Your Watch Later queue is empty"
        emptyDescription="Use the options menu on any video to queue it here."
      />
    </div>
  );
}
