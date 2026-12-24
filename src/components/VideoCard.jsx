import { useState, useRef, useEffect } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  MoreHorizontal,
  Clock,
  Heart,
  CheckCircle2,
  ListPlus,
  Trash2,
  Play,
  FileText,
} from 'lucide-react';

import { resolveVideoId } from '../services/youtube';

export default function VideoCard({
  video,
  categories = [],
  playlists = [],
  isSaved = false,
  onPlay,
  onSave,
  onRemove,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [playlistMenuOpen, setPlaylistMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setPlaylistMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const categoryObj = categories.find((c) => c.id === video.categoryId);
  const categoryName = categoryObj?.name || 'Uncategorised';
  const categoryColor = categoryObj?.color || '#e2b76e';

  const displayDate = video.addedAt
    ? new Date(video.addedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : video.publishedAt
      ? new Date(video.publishedAt).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })
      : '';

  return (
    <article className="group flex flex-col">
      {/* Thumbnail — Primary Visual Anchor */}
      <div
        onClick={() => onPlay && onPlay(video)}
        className="relative aspect-video bg-[var(--surface-elevated)] rounded-lg overflow-hidden ring-1 ring-[var(--thumb-ring)] group-hover:ring-[var(--border-strong)] transition-all duration-300 cursor-pointer"
      >
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)] text-xs">
            No preview
          </div>
        )}

        {/* Subtle bottom scrim for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Center play indicator on hover */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-11 h-11 rounded-full bg-[var(--surface-ground)]/80 backdrop-blur-xs text-[var(--text-primary)] flex items-center justify-center opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100 transition-all duration-200 ring-1 ring-white/20">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
        </div>

        {/* Save button overlay (always visible if saved, otherwise on hover) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (isSaved) {
              onRemove?.(resolveVideoId(video));
            } else {
              onSave?.(video);
            }
          }}
          title={isSaved ? 'Remove from library' : 'Save to library'}
          className={`absolute top-2 right-2 p-1.5 rounded-md backdrop-blur-xs transition-all cursor-pointer ${
            isSaved
              ? 'bg-[var(--accent-editorial)] text-[var(--invert-fg)] opacity-100'
              : 'bg-[var(--surface-ground)]/75 text-[var(--text-primary)] opacity-0 group-hover:opacity-100 hover:bg-[var(--surface-ground)]'
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="w-3.5 h-3.5" />
          ) : (
            <Bookmark className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Watched badge */}
        {video.watched && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[var(--surface-ground)]/80 backdrop-blur-xs text-[10px] font-medium text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Watched
          </span>
        )}

        {/* Duration badge */}
        {video.duration && (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[var(--surface-ground)]/85 text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
            {video.duration}
          </span>
        )}
      </div>

      {/* Editorial Metadata Below Thumbnail */}
      <div className="pt-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <h3
            onClick={() => onPlay && onPlay(video)}
            className="text-[14px] font-medium text-[var(--text-primary)] line-clamp-2 leading-snug cursor-pointer group-hover:text-[var(--accent-editorial)] transition-colors"
            title={video.title}
          >
            {video.title}
          </h3>

          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-xs text-[var(--text-secondary)]">
            <span className="text-[var(--text-secondary)] truncate max-w-[140px]">
              {video.channelTitle}
            </span>
            {displayDate && (
              <>
                <span className="text-[var(--text-muted)]">·</span>
                <span className="tabular-nums">{displayDate}</span>
              </>
            )}
            <span className="text-[var(--text-muted)]">·</span>
            <span className="inline-flex items-center gap-1 truncate">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: categoryColor }}
              />
              <span className="truncate">{categoryName}</span>
            </span>
            {video.notes && (
              <span title="Has personal notes" className="text-[var(--accent-editorial)] ml-0.5">
                <FileText className="w-3 h-3 inline" />
              </span>
            )}
          </div>

          {video.description && (
            <p className="text-xs text-[var(--text-muted)] line-clamp-1 leading-relaxed">
              {video.description}
            </p>
          )}
        </div>

        {/* Quiet More Options */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="More options"
            className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)] transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-48 bg-[var(--surface-elevated)] border border-[var(--border-strong)] rounded-lg shadow-2xl py-1 z-20 text-xs">
              {onToggleWatchLater && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleWatchLater(video);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 text-[var(--text-primary)] hover:bg-[var(--hover-wash)] cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  {video.isWatchLater ? 'Remove Watch Later' : 'Watch Later'}
                </button>
              )}

              {onToggleFavourite && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleFavourite(video);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 text-[var(--text-primary)] hover:bg-[var(--hover-wash)] cursor-pointer"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      video.isFavourite ? 'text-rose-400 fill-rose-400' : 'text-[var(--text-secondary)]'
                    }`}
                  />
                  {video.isFavourite ? 'Remove Favourite' : 'Favourite'}
                </button>
              )}

              {onToggleWatched && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleWatched(video);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 text-[var(--text-primary)] hover:bg-[var(--hover-wash)] cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  {video.watched ? 'Mark Unwatched' : 'Mark Watched'}
                </button>
              )}

              {onAddToPlaylist && playlists.length > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setPlaylistMenuOpen((prev) => !prev)}
                    className="w-full px-3 py-2 text-left flex items-center justify-between text-[var(--text-primary)] hover:bg-[var(--hover-wash)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <ListPlus className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                      Add to Playlist
                    </span>
                    <span className="text-[var(--text-muted)]">›</span>
                  </button>
                  {playlistMenuOpen && (
                    <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-ground)] py-1">
                      {playlists.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => {
                            onAddToPlaylist(video, pl.id);
                            setMenuOpen(false);
                            setPlaylistMenuOpen(false);
                          }}
                          className="w-full px-4 py-1.5 text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)] truncate cursor-pointer"
                        >
                          {pl.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {isSaved && onRemove && (
                <>
                  <div className="border-t border-[var(--border-hairline)] my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      onRemove(video.videoId || video.id);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left flex items-center gap-2 text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove from Library
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
