import { categoriseVideo } from '../utils/categoriseVideo';
import { storage } from './storage';

const YT_API_BASE = 'https://www.googleapis.com/youtube/v3';

export function getConfiguredProxyUrl(explicitProxyUrl = '') {
  const fromArg = (explicitProxyUrl || '').trim();
  const fromEnv = (import.meta?.env?.VITE_YOUTUBE_PROXY_URL || '').trim();
  const fromSettings = (storage.getSettings()?.youtubeProxyUrl || '').trim();
  const raw = fromArg || fromSettings || fromEnv;
  return raw.replace(/\/+$/, '');
}

export function hasYouTubeAccess(apiKey = '', proxyUrl = '') {
  return Boolean((apiKey || '').trim() || getConfiguredProxyUrl(proxyUrl));
}
const SEARCH_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const SEARCH_CACHE_PREFIX = 'utube_yt_cache_v2:';
const memorySearchCache = new Map();

function readCachedSearch(cacheKey) {
  const mem = memorySearchCache.get(cacheKey);
  if (mem && Date.now() - mem.cachedAt < SEARCH_CACHE_TTL_MS) {
    return mem.data;
  }
  try {
    const raw = sessionStorage.getItem(SEARCH_CACHE_PREFIX + cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Date.now() - parsed.cachedAt < SEARCH_CACHE_TTL_MS) {
      memorySearchCache.set(cacheKey, parsed);
      return parsed.data;
    }
    sessionStorage.removeItem(SEARCH_CACHE_PREFIX + cacheKey);
  } catch {
    // ignore sessionStorage errors
  }
  return null;
}

function writeCachedSearch(cacheKey, data) {
  const entry = { cachedAt: Date.now(), data };
  memorySearchCache.set(cacheKey, entry);
  try {
    sessionStorage.setItem(SEARCH_CACHE_PREFIX + cacheKey, JSON.stringify(entry));
  } catch {
    // ignore quota errors
  }
}

/**
 * Extract a YouTube 11-character video ID from standard YouTube URLs or raw ID.
 */
export function parseYouTubeVideoId(input = '') {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      if (['embed', 'live', 'v'].includes(parts[0]) && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Convert ISO 8601 duration (e.g. PT1H12M30S) to readable HH:MM:SS or MM:SS.
 */
export function formatIsoDuration(iso = '') {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '';
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  const pad = (n) => String(n).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
}

export const resolveVideoId = (video) => video?.videoId || video?.id || '';

const OTHER_SCRIPT_REGEX =
  /[\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Thai}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\p{Script=Hangul}]/u;
const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const REGIONAL_CUE_REGEX =
  /\b(malayalam|tamil|telugu|kannada|bengali|marathi|gujarati|punjabi|odia|assamese|kerala|xylem|sslc|plus\s*one|plus\s*two|samacheer|tnpsc|eamcet|kseeb|mht[\s-]*cet)\b/i;

function isAllowedVideoLanguage(snippet = {}, videoLanguage = 'both') {
  const rawAudio = (snippet.defaultAudioLanguage || '').toLowerCase().split('-')[0];
  const rawDefault = (snippet.defaultLanguage || '').toLowerCase().split('-')[0];

  const validAudio = rawAudio && rawAudio !== 'und' && rawAudio !== 'zxx' ? rawAudio : '';
  const validDefault = rawDefault && rawDefault !== 'und' && rawDefault !== 'zxx' ? rawDefault : '';

  // Audio language is authoritative when provided by creator/YouTube
  const primaryLang = validAudio || validDefault;
  if (primaryLang) {
    if (videoLanguage === 'en' && primaryLang !== 'en') return false;
    if (videoLanguage === 'hi' && primaryLang !== 'hi') return false;
    if (videoLanguage === 'both' && primaryLang !== 'en' && primaryLang !== 'hi') {
      return false;
    }
  }

  const title = snippet.title || '';
  const description = snippet.description || '';
  const channel = snippet.channelTitle || '';
  const combinedText = `${title}\n${channel}\n${description}`;

  // Reject any non-Latin / non-Devanagari script in title, channel, or description
  if (OTHER_SCRIPT_REGEX.test(combinedText)) return false;

  // Reject regional-language Indian channels/streams (e.g. Xylem SSLC, Kerala SSLC)
  // unless audio is explicitly tagged as English or Hindi
  if (validAudio !== 'en' && validAudio !== 'hi' && REGIONAL_CUE_REGEX.test(combinedText)) {
    return false;
  }

  if (videoLanguage === 'en' && DEVANAGARI_REGEX.test(title)) return false;

  return true;
}

/**
 * Official YouTube Data API v3 Search + Video Details (for durations & language).
 */
export async function searchYouTubeVideos({
  apiKey,
  proxyUrl = '',
  query,
  maxResults = 50,
  order = 'relevance',
  pageToken = '',
  videoDuration = 'any', // 'any' | 'short' | 'medium' | 'long'
  videoLanguage = 'both', // 'both' | 'en' | 'hi'
  forceRefresh = false,
}) {
  const effectiveProxy = getConfiguredProxyUrl(proxyUrl);
  if (!effectiveProxy && !apiKey) {
    throw new Error('NO_API_KEY');
  }
  const apiBase = effectiveProxy || YT_API_BASE;

  const cacheKey = `${query}|${maxResults}|${order}|${videoDuration}|${videoLanguage}|${pageToken}`;
  if (!forceRefresh) {
    const cached = readCachedSearch(cacheKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    q: query,
    maxResults: String(maxResults),
    order,
    videoEmbeddable: 'true',
  });
  if (!effectiveProxy && apiKey) {
    params.set('key', apiKey);
  }

  if (videoLanguage === 'en') {
    params.set('relevanceLanguage', 'en');
  } else if (videoLanguage === 'hi') {
    params.set('relevanceLanguage', 'hi');
    params.set('regionCode', 'IN');
  } else {
    params.set('regionCode', 'IN');
  }

  if (pageToken) params.set('pageToken', pageToken);
  if (videoDuration && videoDuration !== 'any') params.set('videoDuration', videoDuration);

  const searchRes = await fetch(`${apiBase}/search?${params.toString()}`);
  const searchData = await searchRes.json();

  if (!searchRes.ok) {
    const msg = searchData?.error?.message || 'YouTube API search failed.';
    throw new Error(msg);
  }

  const items = searchData.items || [];
  const videoIds = items.map((i) => i.id?.videoId).filter(Boolean);

  // Fetch durations & full descriptions via official videos.list
  let detailsMap = {};
  if (videoIds.length > 0) {
    const detailsParams = new URLSearchParams({
      part: 'contentDetails,snippet',
      id: videoIds.join(','),
    });
    if (!effectiveProxy && apiKey) {
      detailsParams.set('key', apiKey);
    }
    const detailsRes = await fetch(`${apiBase}/videos?${detailsParams.toString()}`);
    if (detailsRes.ok) {
      const detailsData = await detailsRes.json();
      for (const d of detailsData.items || []) {
        detailsMap[d.id] = d;
      }
    }
  }

  const videos = items
    .map((item) => {
      const videoId = item.id.videoId;
      const detail = detailsMap[videoId];
      const snippet = detail?.snippet || item.snippet;
      if (!isAllowedVideoLanguage(snippet, videoLanguage)) {
        return null;
      }
      const title = snippet.title || 'Untitled Video';
      const description = snippet.description || '';
      const suggestion = categoriseVideo(title, description);

      return {
        id: videoId,
        videoId,
        title,
        channelTitle: snippet.channelTitle || 'Unknown Channel',
        channelId: snippet.channelId || '',
        description,
        thumbnail:
          snippet.thumbnails?.high?.url ||
          snippet.thumbnails?.medium?.url ||
          snippet.thumbnails?.default?.url ||
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        publishedAt: snippet.publishedAt || '',
        duration: detail?.contentDetails?.duration
          ? formatIsoDuration(detail.contentDetails.duration)
          : '',
        language: snippet.defaultAudioLanguage || snippet.defaultLanguage || '',
        categoryId: suggestion.categoryId,
        subcategory: suggestion.subcategory,
        academicMeta: suggestion.academicMeta,
      };
    })
    .filter(Boolean);

  const result = {
    videos,
    nextPageToken: searchData.nextPageToken || '',
    prevPageToken: searchData.prevPageToken || '',
    totalResults: searchData.pageInfo?.totalResults || videos.length,
    cachedAt: Date.now(),
  };

  writeCachedSearch(cacheKey, result);
  return result;
}

/**
 * Fetch metadata for a single YouTube video URL using Data API v3 (if key provided)
 * or official YouTube oEmbed endpoint (no API key required).
 */
export async function fetchVideoMetadataByUrl(urlOrId, apiKey = '', proxyUrl = '') {
  const videoId = parseYouTubeVideoId(urlOrId);
  if (!videoId) {
    throw new Error('Could not find a valid YouTube video ID in that URL.');
  }

  const effectiveProxy = getConfiguredProxyUrl(proxyUrl);
  // 1. Prefer official YouTube Data API v3 when proxy or key is available
  if (effectiveProxy || apiKey) {
    const params = new URLSearchParams({
      part: 'snippet,contentDetails',
      id: videoId,
    });
    if (!effectiveProxy && apiKey) {
      params.set('key', apiKey);
    }
    const apiBase = effectiveProxy || YT_API_BASE;
    const res = await fetch(`${apiBase}/videos?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'YouTube API request failed.');
    }
    const item = data.items?.[0];
    if (!item) {
      throw new Error('Video not found or is private/unavailable.');
    }
    const suggestion = categoriseVideo(item.snippet.title, item.snippet.description);
    return {
      id: videoId,
      videoId,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      description: item.snippet.description,
      thumbnail:
        item.snippet.thumbnails?.high?.url ||
        item.snippet.thumbnails?.medium?.url ||
        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt: item.snippet.publishedAt,
      duration: formatIsoDuration(item.contentDetails?.duration || ''),
      categoryId: suggestion.categoryId,
      subcategory: suggestion.subcategory,
      academicMeta: suggestion.academicMeta,
    };
  }

  // 2. Fallback to official YouTube oEmbed endpoint (public, no key needed)
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
  const res = await fetch(oembedUrl);
  if (!res.ok) {
    throw new Error('Could not fetch video metadata via YouTube oEmbed. Check the URL or enter details manually.');
  }
  const data = await res.json();
  const suggestion = categoriseVideo(data.title || '', '');

  return {
    id: videoId,
    videoId,
    title: data.title || `YouTube Video (${videoId})`,
    channelTitle: data.author_name || 'YouTube Creator',
    channelId: '',
    description: '',
    thumbnail: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    publishedAt: '',
    duration: '',
    categoryId: suggestion.categoryId,
    subcategory: suggestion.subcategory,
    academicMeta: suggestion.academicMeta,
  };
}
