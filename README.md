# UTube — Personal YouTube Discovery & Research Platform

UTube is a distraction-free, dark-themed personal video discovery and research platform built with React, Vite, and Tailwind CSS. It focuses exclusively on your selected interests and avoids Shorts, entertainment noise, and algorithmic rabbit holes.

## Features

- **Six Primary Interest Categories** (fully customizable):
  1. AI & Machine Learning
  2. Computer Science & Coding
  3. Physics & Mathematics
  4. History & Documentaries
  5. Meditation & Philosophy
  6. Academics & Education
- **Official YouTube Integration**:
  - Live search, sorting, duration filtering, and pagination via **YouTube Data API v3**.
  - Embedded playback via the **YouTube IFrame Player API**.
  - Manual YouTube URL import via **YouTube oEmbed** (works even without an API key).
- **Personal Library & Research Tools**:
  - Watch Later, Favourites, Recently Watched, Completed Videos, Research Collection, and Custom Playlists.
  - Per-video personal research notes stored locally in `localStorage`.
  - Automatic category & academic metadata suggestion (`categoriseVideo.js`), always manually overridable.
  - JSON Export & Import for local backups.
- **Academics & Education Section**:
  - Filterable by Class (1–12 & University), Board (CBSE, ICSE, NCERT, Bihar Board BSEB, State Boards, International), Subject, Chapter/Topic, and editable Difficulty labels.
  - Dedicated **Education News** page linking to official portals (CBSE, NCERT, NTA, UGC, HBCSE, BSEB, NSP) with explicit distinction between official announcements and commentary.

## Setup & Running Locally

```bash
npm install
npm run dev
```

### Configuring YouTube Data API v3 (Optional for Live Search)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a project.
2. Enable **YouTube Data API v3**.
3. Create an API key (restrict it to YouTube Data API v3 and your HTTP referrer if deploying).
4. In UTube, go to **Settings** (`/settings`) and paste your API key. It is stored only in your browser's `localStorage`.

Without an API key, you can still import any YouTube video by URL using the **Add Video URL** button, organise playlists, take notes, and watch via the official embedded player.

## Build & Lint

```bash
npm run build
npm run lint
```
