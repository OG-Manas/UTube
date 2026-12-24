import VideoCard from './VideoCard';

export default function VideoGrid({
  videos = [],
  categories = [],
  playlists = [],
  savedIds = new Set(),
  onPlay,
  onSave,
  onRemove,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
  emptyTitle = 'No videos yet',
  emptyDescription = 'Search YouTube or import a video URL to begin building your collection.',
}) {
  if (!videos.length) {
    return (
      <div className="py-12 px-6 border-t border-b border-[var(--border-hairline)] text-center">
        <p className="font-editorial text-lg text-[var(--text-primary)] mb-1">{emptyTitle}</p>
        <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-7">
      {videos.map((video) => {
        const vidKey = video.videoId || video.id;
        return (
          <VideoCard
            key={vidKey}
            video={video}
            categories={categories}
            playlists={playlists}
            isSaved={savedIds.has(vidKey)}
            onPlay={onPlay}
            onSave={onSave}
            onRemove={onRemove}
            onToggleWatchLater={onToggleWatchLater}
            onToggleFavourite={onToggleFavourite}
            onToggleWatched={onToggleWatched}
            onAddToPlaylist={onAddToPlaylist}
          />
        );
      })}
    </div>
  );
}
