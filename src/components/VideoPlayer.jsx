import { useEffect, useRef, useState, useMemo } from 'react';
import '@vidstack/react/player/styles/default/theme.css';
import '@vidstack/react/player/styles/default/layouts/video.css';
import { MediaPlayer, MediaProvider } from '@vidstack/react';
import {
  defaultLayoutIcons,
  DefaultVideoLayout,
} from '@vidstack/react/player/layouts/default';
import {
  X,
  Bookmark,
  BookmarkCheck,
  Clock,
  Heart,
  CheckCircle2,
  ListPlus,
  Save,
  ExternalLink,
  GraduationCap,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { DIFFICULTY_LEVELS } from '../data/categories';

let ytApiPromise = null;
function loadYouTubeIframeAPI() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve(window.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

function parseTimestampToSeconds(ts) {
  const parts = ts.split(':').map((n) => parseInt(n, 10));
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2];

export default function VideoPlayer({
  video,
  categories = [],
  playlists = [],
  playerMode = 'hybrid',
  isSaved = false,
  onClose,
  onSave,
  onRemove,
  onUpdateVideo,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
}) {
  const playerContainerRef = useRef(null);
  const playerWrapperRef = useRef(null);
  const playerInstanceRef = useRef(null);
  const vidstackRef = useRef(null);

  const videoId = video?.videoId || video?.id;
  const [prevVideoId, setPrevVideoId] = useState(videoId);
  const [notes, setNotes] = useState(video?.notes || '');
  const [notesSavedToast, setNotesSavedToast] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState('');
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const latestVideoRef = useRef(video);
  const latestOnToggleWatchedRef = useRef(onToggleWatched);

  if (videoId !== prevVideoId) {
    setPrevVideoId(videoId);
    setNotes(video?.notes || '');
  }

  useEffect(() => {
    latestVideoRef.current = video;
    latestOnToggleWatchedRef.current = onToggleWatched;
  }, [video, onToggleWatched]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!videoId || playerMode !== 'hybrid') return;
    let destroyed = false;

    loadYouTubeIframeAPI().then((YT) => {
      if (destroyed || !playerContainerRef.current) return;
      playerContainerRef.current.innerHTML = '<div id="mytube-yt-player"></div>';
      playerInstanceRef.current = new YT.Player('mytube-yt-player', {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          fs: 1,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            const iframe = event.target?.getIframe?.();
            if (iframe) {
              iframe.setAttribute('allowfullscreen', 'true');
              iframe.setAttribute(
                'allow',
                'autoplay; encrypted-media; picture-in-picture; fullscreen'
              );
            }
          },
          onStateChange: (event) => {
            const currentVideo = latestVideoRef.current;
            if (event.data === 0 && !currentVideo?.watched && latestOnToggleWatchedRef.current) {
              latestOnToggleWatchedRef.current(currentVideo);
            }
          },
        },
      });
    });

    return () => {
      destroyed = true;
      try {
        playerInstanceRef.current?.destroy?.();
      } catch {
        // ignore cleanup error
      }
      playerInstanceRef.current = null;
    };
  }, [videoId, playerMode]);

  const noteTimestamps = useMemo(() => {
    const matches = notes.match(/\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b/g) || [];
    return Array.from(new Set(matches)).slice(0, 8);
  }, [notes]);

  if (!video || !videoId) return null;

  const handleSeekBy = (deltaSeconds) => {
    const p = playerInstanceRef.current;
    if (!p?.getCurrentTime || !p?.seekTo) return;
    const current = p.getCurrentTime() || 0;
    const total = p.getDuration?.() || 99999;
    const next = Math.max(0, Math.min(total, current + deltaSeconds));
    p.seekTo(next, true);
  };

  const handleSeekTo = (seconds) => {
    if (playerMode === 'vidstack') {
      if (vidstackRef.current) {
        vidstackRef.current.currentTime = seconds;
        vidstackRef.current.play?.();
      }
      return;
    }
    const p = playerInstanceRef.current;
    if (!p?.seekTo) return;
    p.seekTo(seconds, true);
    p.playVideo?.();
  };

  const handleCycleRate = () => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate);
    const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    playerInstanceRef.current?.setPlaybackRate?.(nextRate);
    setPlaybackRate(nextRate);
  };

  const handleToggleFullscreen = async () => {
    const el = playerWrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        await window.screen?.orientation?.lock?.('landscape').catch(() => {});
      } else {
        await document.exitFullscreen();
        window.screen?.orientation?.unlock?.();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleSaveNotes = () => {
    if (!isSaved) {
      onSave(video, { notes });
    } else {
      onUpdateVideo(videoId, { notes });
    }
    setNotesSavedToast(true);
    setTimeout(() => setNotesSavedToast(false), 2000);
  };

  const handleCategoryChange = (newCatId) => {
    if (!isSaved) {
      onSave(video, { categoryId: newCatId });
    } else {
      onUpdateVideo(videoId, { categoryId: newCatId });
    }
  };

  const handleDifficultyChange = (difficulty) => {
    const nextMeta = { ...(video.academicMeta || {}), difficulty };
    if (!isSaved) {
      onSave(video, { academicMeta: nextMeta });
    } else {
      onUpdateVideo(videoId, { academicMeta: nextMeta });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-0 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-6xl bg-[var(--surface-ground)] border-0 sm:border sm:border-[var(--border-strong)] rounded-none sm:rounded-xl overflow-hidden shadow-2xl h-full sm:h-auto sm:max-h-[95vh] flex flex-col">
        {/* Top bar */}
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0 bg-[var(--surface-elevated)]">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-medium text-[var(--text-primary)] truncate">
              {video.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] truncate">{video.channelTitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:bg-[var(--hover-wash)] text-xs text-[var(--text-primary)] flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">YouTube</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close player"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content: Player + Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-3 flex-1 overflow-y-auto">
          <div className="lg:col-span-2 p-0 sm:p-5 space-y-4">
            {playerMode === 'vidstack' ? (
              <div className="aspect-video w-full bg-black sm:rounded-lg overflow-hidden ring-1 ring-[var(--thumb-ring)]">
                <MediaPlayer
                  ref={vidstackRef}
                  title={video.title}
                  src={`youtube/${videoId}`}
                  autoPlay
                  muted={false}
                  volume={1}
                  playsInline
                  viewType="video"
                  streamType="on-demand"
                  className="w-full h-full"
                  onCanPlay={() => {
                    if (vidstackRef.current) {
                      vidstackRef.current.muted = false;
                      vidstackRef.current.volume = 1;
                    }
                  }}
                  onEnd={() => {
                    if (!video?.watched && onToggleWatched) {
                      onToggleWatched(video);
                    }
                  }}
                >
                  <MediaProvider />
                  <DefaultVideoLayout
                    icons={defaultLayoutIcons}
                    smallLayoutWhen={false}
                  />
                </MediaPlayer>
              </div>
            ) : (
              <div
                ref={playerWrapperRef}
                className="bg-black sm:rounded-lg overflow-hidden ring-1 ring-[var(--thumb-ring)] flex flex-col"
              >
                <div className="aspect-video w-full bg-black">
                  <div ref={playerContainerRef} className="w-full h-full" />
                </div>

                {/* Compact UTube Research Toolbar below native YouTube player */}
                <div className="bg-[var(--surface-elevated)] border-t border-[var(--border-hairline)] px-3 py-1.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSeekBy(-10)}
                      title="Back 10s"
                      className="px-2 py-1 rounded-md hover:bg-[var(--hover-wash)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center gap-1 text-[11px]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>10s</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSeekBy(10)}
                      title="Forward 10s"
                      className="px-2 py-1 rounded-md hover:bg-[var(--hover-wash)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center gap-1 text-[11px]"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>10s</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCycleRate}
                      title="Playback speed"
                      className="px-2 py-1 rounded-md hover:bg-[var(--hover-wash)] text-[11px] font-medium tabular-nums text-[var(--accent-editorial)] cursor-pointer"
                    >
                      {playbackRate}x
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline text-[11px] text-[var(--text-muted)]">
                      Use ⚙ inside video for 1080p Quality
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                      className="p-1.5 rounded-md hover:bg-[var(--hover-wash)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-4 h-4" />
                      ) : (
                        <Maximize2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="px-4 sm:px-0 space-y-4">
              {/* Action bar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => (isSaved ? onRemove(videoId) : onSave(video))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-[var(--accent-editorial)] text-[var(--invert-fg)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:bg-[var(--active-wash)] border border-[var(--border-hairline)]'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-3.5 h-3.5" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  {isSaved ? 'Saved' : 'Save to Library'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchLater(video)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                    video.isWatchLater
                      ? 'bg-[var(--active-wash)] text-[var(--text-primary)] border-white/25'
                      : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-hairline)]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Watch Later
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavourite(video)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                    video.isFavourite
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-hairline)]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${video.isFavourite ? 'fill-current' : ''}`} />
                  Favourite
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatched(video)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                    video.watched
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-hairline)]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {video.watched ? 'Watched' : 'Mark Watched'}
                </button>
              </div>

              {/* Category & Playlist controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--border-hairline)]">
                <div>
                  <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                    Category
                  </label>
                  <select
                    value={video.categoryId || ''}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-editorial)]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                    Add to Playlist
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      value={selectedPlaylistId}
                      onChange={(e) => setSelectedPlaylistId(e.target.value)}
                      className="flex-1 bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-editorial)]"
                    >
                      <option value="">Select playlist…</option>
                      {playlists.map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!selectedPlaylistId}
                      onClick={() => {
                        if (selectedPlaylistId) {
                          onAddToPlaylist(video, selectedPlaylistId);
                          setSelectedPlaylistId('');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 disabled:opacity-40 text-xs font-medium text-[var(--invert-fg)] flex items-center gap-1 cursor-pointer"
                    >
                      <ListPlus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Academic Metadata */}
              {video.categoryId === 'academics-education' && (
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--accent-editorial)] flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4" />
                      Academic Details
                    </span>
                    <select
                      value={video.academicMeta?.difficulty || 'Beginner'}
                      onChange={(e) => handleDifficultyChange(e.target.value)}
                      className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-md px-2 py-1 text-[11px] text-[var(--text-primary)]"
                    >
                      {DIFFICULTY_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
                    {video.academicMeta?.classLevel && (
                      <span className="px-2 py-0.5 rounded bg-[var(--hover-wash)] text-[var(--text-primary)]">
                        {video.academicMeta.classLevel}
                      </span>
                    )}
                    {video.academicMeta?.board && (
                      <span className="px-2 py-0.5 rounded bg-[var(--hover-wash)] text-[var(--text-primary)]">
                        {video.academicMeta.board}
                      </span>
                    )}
                    {video.academicMeta?.subject && (
                      <span className="px-2 py-0.5 rounded bg-[var(--hover-wash)] text-[var(--text-primary)]">
                        {video.academicMeta.subject}
                      </span>
                    )}
                    {video.academicMeta?.chapter && (
                      <span className="px-2 py-0.5 rounded bg-[var(--hover-wash)] text-[var(--text-primary)]">
                        {video.academicMeta.chapter}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Description */}
              {video.description && (
                <div className="pt-3 border-t border-[var(--border-hairline)]">
                  <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Description
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] whitespace-pre-line leading-relaxed max-h-36 overflow-y-auto">
                    {video.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Personal Research Notes */}
          <div className="border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] p-4 sm:p-5 flex flex-col bg-[var(--surface-elevated)]">
            <div className="flex items-center justify-between mb-1.5">
              <h3 className="font-editorial text-base font-medium text-[var(--text-primary)]">
                Research Notes
              </h3>
              {notesSavedToast && (
                <span className="text-[11px] text-emerald-400 font-medium">Saved</span>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] mb-3">
              Include timestamps (e.g. <code>12:30</code>) to jump straight to that moment.
            </p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key takeaways, timestamps (e.g. 12:30), formulas, or questions…"
              className="flex-1 min-h-[180px] w-full bg-[var(--surface-ground)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg p-3 text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none resize-none leading-relaxed"
            />
            {noteTimestamps.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2.5">
                {noteTimestamps.map((ts) => (
                  <button
                    key={ts}
                    type="button"
                    onClick={() => handleSeekTo(parseTimestampToSeconds(ts))}
                    className="px-2 py-0.5 rounded-full bg-[var(--hover-wash)] border border-[var(--border-hairline)] text-[11px] text-[var(--accent-editorial)] tabular-nums hover:bg-[var(--active-wash)] cursor-pointer"
                  >
                    ▶ {ts}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={handleSaveNotes}
              className="mt-3 w-full py-2 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 text-xs sm:text-sm font-medium text-[var(--invert-fg)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Notes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
