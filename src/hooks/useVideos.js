import { useState, useEffect, useCallback, useMemo } from 'react';
import { storage } from '../services/storage';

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
    () => new Set(videos.map((v) => v.videoId || v.id)),
    [videos]
  );

  const saveVideo = useCallback((video, overrides = {}) => {
    const videoId = video.videoId || video.id;
    setVideos((prev) => {
      const existing = prev.find((v) => (v.videoId || v.id) === videoId);
      if (existing) {
        return prev.map((v) =>
          (v.videoId || v.id) === videoId ? { ...v, ...overrides } : v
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
    setVideos((prev) => prev.filter((v) => (v.videoId || v.id) !== videoId));
    setPlaylists((prev) =>
      prev.map((pl) => ({
        ...pl,
        videoIds: pl.videoIds.filter((id) => id !== videoId),
      }))
    );
  }, []);

  const updateVideo = useCallback((videoId, patch) => {
    setVideos((prev) =>
      prev.map((v) => ((v.videoId || v.id) === videoId ? { ...v, ...patch } : v))
    );
  }, []);

  const toggleWatchLater = useCallback(
    (video) => {
      const videoId = video.videoId || video.id;
      const existing = videos.find((v) => (v.videoId || v.id) === videoId);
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
      const videoId = video.videoId || video.id;
      const existing = videos.find((v) => (v.videoId || v.id) === videoId);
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
      const videoId = video.videoId || video.id;
      const existing = videos.find((v) => (v.videoId || v.id) === videoId);
      if (!existing) {
        saveVideo(video, { watched: true, lastWatchedAt: new Date().toISOString() });
      } else {
        updateVideo(videoId, {
          watched: !existing.watched,
          lastWatchedAt: new Date().toISOString(),
        });
      }
    },
    [videos, saveVideo, updateVideo]
  );

  const markRecentlyWatched = useCallback(
    (video) => {
      const videoId = video.videoId || video.id;
      const existing = videos.find((v) => (v.videoId || v.id) === videoId);
      if (existing) {
        updateVideo(videoId, { lastWatchedAt: new Date().toISOString() });
      }
    },
    [videos, updateVideo]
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
