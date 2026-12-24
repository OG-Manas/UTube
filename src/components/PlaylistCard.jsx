import { ListVideo, Trash2, Play } from 'lucide-react';

export default function PlaylistCard({ playlist, videos = [], onOpen, onDelete }) {
  const playlistVideos = videos.filter((v) =>
    playlist.videoIds.includes(v.videoId || v.id)
  );
  const coverThumb = playlistVideos[0]?.thumbnail;

  return (
    <div className="group flex flex-col">
      {/* Stacked archival cover */}
      <div className="relative pt-1.5">
        <div className="mx-3 h-1.5 rounded-t bg-[var(--hover-wash)] border-t border-x border-[var(--border-hairline)]" />
        <div
          onClick={() => onOpen(playlist)}
          className="relative aspect-video bg-[var(--surface-elevated)] rounded-lg overflow-hidden ring-1 ring-[var(--thumb-ring)] group-hover:ring-[var(--border-strong)] transition-all cursor-pointer"
        >
          {coverThumb ? (
            <img
              src={coverThumb}
              alt={playlist.name}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[var(--text-muted)] gap-1.5">
              <ListVideo className="w-7 h-7" />
              <span className="text-[11px]">Empty Collection</span>
            </div>
          )}
          <div
            className={`absolute inset-0 flex items-end justify-between p-3 ${
              coverThumb ? 'bg-gradient-to-t from-black/75 via-transparent to-transparent' : ''
            }`}
          >
            <span className="px-2 py-0.5 rounded bg-[var(--surface-ground)]/85 text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
              {playlistVideos.length} {playlistVideos.length === 1 ? 'item' : 'items'}
            </span>
            <span className="w-8 h-8 rounded-full bg-[var(--accent-editorial)] text-[var(--invert-fg)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </span>
          </div>
        </div>
      </div>

      <div className="pt-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0 cursor-pointer" onClick={() => onOpen(playlist)}>
          <h3 className="text-[14px] font-medium text-[var(--text-primary)] truncate group-hover:text-[var(--accent-editorial)] transition-colors">
            {playlist.name}
          </h3>
          {playlist.description && (
            <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mt-0.5">
              {playlist.description}
            </p>
          )}
        </div>
        {!playlist.isSystem && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(playlist.id)}
            title="Delete playlist"
            className="p-1 rounded-md text-[var(--text-muted)] hover:text-rose-400 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
