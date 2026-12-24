import { useState, useEffect, useCallback, useMemo } from 'react';
import { storage } from '../services/storage';

const resolveVideoId = (video) => video?.videoId || video?.id || '';

export function useVideos() {
  const [videos, setVideos] = useState(() => storage.getVideos());
  const [playlists, setPlaylists] = useState(() => storage.getPlaylists());
  const [settings, setSettings] = useState(() => storage.getSettings());

  useEffect(() => {
    storage.saveVideos(videos);
  }, [videos]);

  useEffect(() => {
    storage.savePlaylists(playlists);
  }, [playlists]);

  useEffect(() => {
    storage.saveSettings(settings);
  }, [settings]);

  const savedIds = useMemo(
    () => new Set(videos.map(resolveVideoId)),
    [videos]
  );

  const saveVideo = useCallback((video, overrides = {}) => {
    const videoId = resolveVideoId(video);
    if (!videoId) return;
    setVideos((prev) => {
      const existing = prev.find((v) => resolveVideoId(v) === videoId);
      if (existing) {
        return prev.map((v) =>
          resolveVideoId(v) === videoId ? { ...v, ...overrides } : v
        );
      }
      const newEntry = {
        ...video,
        id: videoId,
        videoId,
        addedAt: new Date().toISOString(),
        lastWatchedAt: null,
        watched: false,
        isFavourite: false,
        isWatchLater: false,
        notes: '',
        ...overrides,
      };
      return [newEntry, ...prev];
    });
  }, []);

  const removeVideo = useCallback((videoId) => {
    setVideos((prev) => prev.filter((v) => resolveVideoId(v) !== videoId));
    setPlaylists((prev) =>
      prev.map((pl) => ({
        ...pl,
        videoIds: pl.videoIds.filter((id) => id !== videoId),
      }))
    );
  }, []);

  const updateVideo = useCallback((videoId, patch) => {
    setVideos((prev) =>
      prev.map((v) => (resolveVideoId(v) === videoId ? { ...v, ...patch } : v))
    );
  }, []);

  const toggleWatchLater = useCallback(
    (video) => {
      const videoId = resolveVideoId(video);
      const existing = videos.find((v) => resolveVideoId(v) === videoId);
      if (!existing) {
        saveVideo(video, { isWatchLater: true });
      } else {
        updateVideo(videoId, { isWatchLater: !existing.isWatchLater });
      }
    },
    [videos, saveVideo, updateVideo]
  );

  const toggleFavourite = useCallback(
    (video) => {
      const videoId = resolveVideoId(video);
      const existing = videos.find((v) => resolveVideoId(v) === videoId);
      if (!existing) {
        saveVideo(video, { isFavourite: true });
      } else {
        updateVideo(videoId, { isFavourite: !existing.isFavourite });
      }
    },
    [videos, saveVideo, updateVideo]
  );

  const toggleWatched = useCallback(
    (video) => {
      const videoId = resolveVideoId(video);
      const existing = videos.find((v) => resolveVideoId(v) === videoId);
      if (!existing) {
        saveVideo(video, { watched: true, lastWatchedAt: new Date().toISOString() });
      } else {
        const nextWatched = !existing.watched;
        updateVideo(videoId, {
          watched: nextWatched,
          ...(nextWatched ? { lastWatchedAt: new Date().toISOString() } : {}),
        });
      }
    },
    [videos, saveVideo, updateVideo]
  );

  const markRecentlyWatched = useCallback(
    (video) => {
      const videoId = resolveVideoId(video);
      if (!videoId) return;
      const now = new Date().toISOString();
      const existing = videos.find((v) => resolveVideoId(v) === videoId);
      if (existing) {
        updateVideo(videoId, { watched: true, lastWatchedAt: now });
      } else {
        saveVideo(video, { watched: true, lastWatchedAt: now });
      }
    },
    [videos, saveVideo, updateVideo]
  );

  const createPlaylist = useCallback((name, description = '') => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const newPl = {
      id: 'pl-' + Date.now().toString(36),
      name: trimmed,
      description: description.trim(),
      videoIds: [],
      createdAt: new Date().toISOString(),
    };
    setPlaylists((prev) => [...prev, newPl]);
    return newPl;
  }, []);

  const deletePlaylist = useCallback((playlistId) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId || p.isSystem));
  }, []);

  const addVideoToPlaylist = useCallback(
    (video, playlistId) => {
      const videoId = video.videoId || video.id;
      if (!savedIds.has(videoId)) {
        saveVideo(video);
      }
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId && !pl.videoIds.includes(videoId)
            ? { ...pl, videoIds: [...pl.videoIds, videoId] }
            : pl
        )
      );
    },
    [savedIds, saveVideo]
  );

  const removeVideoFromPlaylist = useCallback((videoId, playlistId) => {
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId
          ? { ...pl, videoIds: pl.videoIds.filter((id) => id !== videoId) }
          : pl
      )
    );
  }, []);

  const reloadFromStorage = useCallback(() => {
    setVideos(storage.getVideos());
    setPlaylists(storage.getPlaylists());
    setSettings(storage.getSettings());
  }, []);

  return {
    videos,
    playlists,
    settings,
    setSettings,
    savedIds,
    saveVideo,
    removeVideo,
    updateVideo,
    toggleWatchLater,
    toggleFavourite,
    toggleWatched,
    markRecentlyWatched,
    createPlaylist,
    deletePlaylist,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    reloadFromStorage,
  };
}
