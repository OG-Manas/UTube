import http from 'node:http';
import { URL } from 'node:url';

const PORT = Number(process.env.PORT || 8787);
const YOUTUBE_API_KEY = (process.env.YOUTUBE_API_KEY || '').trim();
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const YT_API_BASE = 'https://www.googleapis.com/youtube/v3';
const CACHE_TTL_MS = 15 * 60 * 1000;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 60;

const responseCache = new Map();
const rateLimitByIp = new Map();

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateLimitByIp.get(ip);
  if (!entry || now - entry.windowStart >= RATE_WINDOW_MS) {
    rateLimitByIp.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQUESTS;
}

const ALLOWED_SEARCH_PARAMS = new Set([
  'part',
  'type',
  'q',
  'maxResults',
  'order',
  'videoEmbeddable',
  'relevanceLanguage',
  'regionCode',
  'pageToken',
  'videoDuration',
]);

const ALLOWED_VIDEOS_PARAMS = new Set(['part', 'id']);

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: { message: 'Method not allowed' } });
    return;
  }

  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (reqUrl.pathname === '/health') {
    sendJson(res, 200, { ok: true, keyConfigured: Boolean(YOUTUBE_API_KEY) });
    return;
  }

  if (!YOUTUBE_API_KEY) {
    sendJson(res, 500, { error: { message: 'Server YOUTUBE_API_KEY is not configured.' } });
    return;
  }

  const clientIp = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  if (isRateLimited(clientIp)) {
    sendJson(res, 429, { error: { message: 'Rate limit exceeded. Try again in a minute.' } });
    return;
  }

  let endpoint = null;
  let allowedParams = null;
  if (reqUrl.pathname === '/api/youtube/search') {
    endpoint = 'search';
    allowedParams = ALLOWED_SEARCH_PARAMS;
  } else if (reqUrl.pathname === '/api/youtube/videos') {
    endpoint = 'videos';
    allowedParams = ALLOWED_VIDEOS_PARAMS;
  } else {
    sendJson(res, 404, { error: { message: 'Not found' } });
    return;
  }

  const upstreamParams = new URLSearchParams();
  for (const [k, v] of reqUrl.searchParams.entries()) {
    if (allowedParams.has(k) && v) {
      upstreamParams.set(k, v);
    }
  }
  const cacheKey = `${endpoint}:${upstreamParams.toString()}`;
  const cached = responseCache.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    sendJson(res, 200, cached.data);
    return;
  }

  upstreamParams.set('key', YOUTUBE_API_KEY);
  try {
    const upstreamRes = await fetch(`${YT_API_BASE}/${endpoint}?${upstreamParams.toString()}`);
    const data = await upstreamRes.json();
    if (upstreamRes.ok) {
      responseCache.set(cacheKey, { cachedAt: Date.now(), data });
    }
    sendJson(res, upstreamRes.status, data);
  } catch (err) {
    sendJson(res, 502, { error: { message: err?.message || 'Upstream YouTube request failed.' } });
  }
});

server.listen(PORT, () => {
  console.log(`UTube YouTube proxy listening on http://localhost:${PORT}/api/youtube`);
});
