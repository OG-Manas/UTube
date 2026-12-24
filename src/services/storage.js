import { DEFAULT_CATEGORIES } from '../data/categories';

const KEYS = {
  VIDEOS: 'mytube_videos_v1',
  PLAYLISTS: 'mytube_playlists_v1',
  CATEGORIES: 'mytube_categories_v1',
  SETTINGS: 'mytube_settings_v1',
};

export const DEFAULT_SETTINGS = {
  youtubeApiKey: '',
  youtubeProxyUrl: '',
  theme: 'dark', // 'dark' | 'light'
  videoLanguage: 'both', // 'both' (Hindi & English) | 'en' | 'hi'
  playerMode: 'hybrid', // 'hybrid' | 'vidstack'
  themeDensity: 'comfortable', // 'comfortable' | 'compact'
  accentColor: 'indigo',
  autoCategorise: true,
  academic: {
    currentClass: 'Class 11',
    additionalClasses: ['Class 9', 'Class 12'],
    board: 'CBSE',
    language: 'English',
    subjects: ['Physics', 'Mathematics', 'Computer Science'],
    competitiveExams: ['JEE'],
  },
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to persist to localStorage:', err);
  }
}

export const storage = {
  getVideos() {
    return safeRead(KEYS.VIDEOS, []);
  },
  saveVideos(videos) {
    safeWrite(KEYS.VIDEOS, videos);
  },

  getPlaylists() {
    return safeRead(KEYS.PLAYLISTS, [
      {
        id: 'pl-research',
        name: 'Research Collection',
        description: 'Deep-dive lectures, papers, and technical talks.',
        videoIds: [],
        createdAt: new Date().toISOString(),
        isSystem: true,
      },
    ]);
  },
  savePlaylists(playlists) {
    safeWrite(KEYS.PLAYLISTS, playlists);
  },

  getCategories() {
    const stored = safeRead(KEYS.CATEGORIES, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      return DEFAULT_CATEGORIES;
    }
    return stored;
  },
  saveCategories(categories) {
    safeWrite(KEYS.CATEGORIES, categories);
  },

  getSettings() {
    const stored = safeRead(KEYS.SETTINGS, {});
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      academic: {
        ...DEFAULT_SETTINGS.academic,
        ...(stored.academic || {}),
      },
    };
  },
  saveSettings(settings) {
    safeWrite(KEYS.SETTINGS, settings);
  },

  exportAll() {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      videos: this.getVideos(),
      playlists: this.getPlaylists(),
      categories: this.getCategories(),
      settings: {
        ...this.getSettings(),
        youtubeApiKey: '', // Never export private API key by default
      },
    };
  },

  importAll(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid backup file format.');
    }
    if (Array.isArray(payload.videos)) this.saveVideos(payload.videos);
    if (Array.isArray(payload.playlists)) this.savePlaylists(payload.playlists);
    if (Array.isArray(payload.categories)) this.saveCategories(payload.categories);
    if (payload.settings && typeof payload.settings === 'object') {
      const current = this.getSettings();
      this.saveSettings({
        ...current,
        ...payload.settings,
        youtubeApiKey: current.youtubeApiKey || payload.settings.youtubeApiKey || '',
      });
    }
  },
};
