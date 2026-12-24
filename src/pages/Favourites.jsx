import VideoGrid from '../components/VideoGrid';

export default function Favourites({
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
  const list = videos.filter((v) => v.isFavourite);

  return (
    <div className="space-y-6 pb-14">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
          Favourites
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 tabular-nums">
          {list.length} {list.length === 1 ? 'lecture' : 'lectures'} and talks marked as essential.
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
        emptyTitle="No favourites yet"
        emptyDescription="Star any video from its options menu or inside the player."
      />
    </div>
  );
}
