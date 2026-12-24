import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Loader2,
  AlertCircle,
  Newspaper,
  KeyRound,
  Info,
} from 'lucide-react';
import {
  ACADEMIC_CLASSES,
  EDUCATION_BOARDS,
  ACADEMIC_SUBJECTS,
  DIFFICULTY_LEVELS,
} from '../data/categories';
import { hasYouTubeAccess, searchYouTubeVideos } from '../services/youtube';
import VideoGrid from '../components/VideoGrid';

const LECTURE_TYPES = [
  'All Types',
  'NCERT Chapter-wise Explanation',
  'Conceptual Lecture',
  'Numerical Problem-Solving',
  'Revision Session',
  'Exam Preparation',
  'Foundation Course',
  'Olympiad Lecture',
];

export default function Academics({
  videos,
  playlists,
  categories,
  savedIds,
  settings,
  apiKey,
  onPlay,
  onSave,
  onRemove,
  onToggleWatchLater,
  onToggleFavourite,
  onToggleWatched,
  onAddToPlaylist,
}) {
  const [classLevel, setClassLevel] = useState(settings?.academic?.currentClass || 'Class 11');
  const [board, setBoard] = useState(settings?.academic?.board || 'CBSE');
  const [subject, setSubject] = useState(settings?.academic?.subjects?.[0] || 'Physics');
  const [chapterTopic, setChapterTopic] = useState('');
  const [lectureType, setLectureType] = useState('All Types');
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const savedAcademicVideos = useMemo(() => {
    return videos.filter((v) => {
      if (v.categoryId !== 'academics-education') return false;
      if (difficultyFilter !== 'All' && v.academicMeta?.difficulty !== difficultyFilter) {
        return false;
      }
      return true;
    });
  }, [videos, difficultyFilter]);

  const handleDiscoverLectures = async (e) => {
    e.preventDefault();
    if (!hasYouTubeAccess(apiKey)) return;
    setLoading(true);
    setError('');

    const queryParts = [
      classLevel,
      board !== 'Competitive (JEE / NEET / Olympiad)' ? board : '',
      subject,
      chapterTopic.trim(),
      lectureType !== 'All Types' ? lectureType : 'lecture',
    ].filter(Boolean);

    try {
      const res = await searchYouTubeVideos({
        apiKey,
        query: queryParts.join(' '),
        maxResults: 50,
        order: 'relevance',
        videoLanguage: settings?.videoLanguage || 'both',
      });
      const tagged = res.videos.map((v) => ({
        ...v,
        categoryId: 'academics-education',
        academicMeta: {
          classLevel,
          board,
          subject,
          chapter: chapterTopic.trim(),
          topic: lectureType !== 'All Types' ? lectureType : '',
          difficulty: difficultyFilter !== 'All' ? difficultyFilter : 'Beginner',
        },
      }));
      setResults(tagged);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const sharedCardProps = {
    categories,
    playlists,
    savedIds,
    onPlay,
    onSave,
    onRemove,
    onToggleWatchLater,
    onToggleFavourite,
    onToggleWatched,
    onAddToPlaylist,
  };

  return (
    <div className="space-y-6 pb-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            Academics & Education
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Class 1–12, CBSE, ICSE, State Boards (including Bihar Board), NCERT, JEE/NEET & University lectures.
          </p>
        </div>

        <Link
          to="/news"
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 whitespace-nowrap"
        >
          <Newspaper className="w-3.5 h-3.5 text-[var(--accent-editorial)]" />
          Education News
        </Link>
      </div>

      {/* Academic Filters */}
      <form
        onSubmit={handleDiscoverLectures}
        className="py-4 border-b border-[var(--border-hairline)] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
              Class
            </label>
            <select
              value={classLevel}
              onChange={(e) => setClassLevel(e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              {ACADEMIC_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Board</label>
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              {EDUCATION_BOARDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              {ACADEMIC_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Focus</label>
            <select
              value={lectureType}
              onChange={(e) => setLectureType(e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              {LECTURE_TYPES.map((lt) => (
                <option key={lt} value={lt}>
                  {lt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
              Difficulty (Editable)
            </label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="All">All Levels</option>
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={chapterTopic}
            onChange={(e) => setChapterTopic(e.target.value)}
            placeholder="Chapter or topic (e.g. 'Laws of Motion', 'Quadratic Equations')…"
            className="flex-1 bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
          />
          <button
            type="submit"
            disabled={!apiKey || loading}
            className="px-5 py-2 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 disabled:opacity-40 text-xs sm:text-sm font-medium text-[var(--invert-fg)] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Find Lectures
          </button>
        </div>

        <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0" />
          Difficulty labels are user-editable organisational tags, not externally verified ratings.
        </p>
      </form>

      {!hasYouTubeAccess(apiKey) ? (
        <div className="py-4 px-4 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <KeyRound className="w-4 h-4 text-[var(--accent-editorial)] shrink-0" />
            <span>
              Set your YouTube Proxy URL (or API key) in Settings to search lectures live. Saved lectures remain available below.
            </span>
          </div>
          <Link
            to="/settings"
            className="px-3.5 py-1.5 rounded-full bg-[var(--invert-bg)] hover:opacity-90 text-xs font-medium text-[var(--invert-fg)] shrink-0"
          >
            API Settings
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {results.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
                Discovered Lectures ({classLevel} · {board} · {subject})
              </h2>
              <VideoGrid videos={results} {...sharedCardProps} />
            </section>
          )}
        </>
      )}

      <section className="space-y-4">
        <div className="border-b border-[var(--border-hairline)] pb-2">
          <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
            Saved Academic Videos ({savedAcademicVideos.length})
          </h2>
        </div>
        <VideoGrid
          videos={savedAcademicVideos}
          {...sharedCardProps}
          emptyTitle="No saved academic lectures yet"
          emptyDescription="Search above or import an NCERT, CBSE, JEE, or University lecture URL."
        />
      </section>
    </div>
  );
}
