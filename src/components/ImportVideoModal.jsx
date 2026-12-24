import { useState } from 'react';
import { X, Link2, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { fetchVideoMetadataByUrl, parseYouTubeVideoId } from '../services/youtube';
import { categoriseVideo } from '../utils/categoriseVideo';
import { ACADEMIC_CLASSES, EDUCATION_BOARDS, ACADEMIC_SUBJECTS } from '../data/categories';

export default function ImportVideoModal({
  isOpen,
  onClose,
  onSaveVideo,
  categories = [],
  apiKey = '',
}) {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);

  if (!isOpen) return null;

  const handleFetch = async (e) => {
    e.preventDefault();
    setError('');
    const videoId = parseYouTubeVideoId(urlInput);
    if (!videoId) {
      setError('Enter a valid YouTube URL (e.g. https://www.youtube.com/watch?v=...) or 11-character Video ID.');
      return;
    }

    setLoading(true);
    try {
      const meta = await fetchVideoMetadataByUrl(urlInput, apiKey);
      setDraft(meta);
    } catch (err) {
      const suggestion = categoriseVideo('', '');
      setError(`${err.message} You can still fill in the title and save manually below.`);
      setDraft({
        id: videoId,
        videoId,
        title: '',
        channelTitle: '',
        description: '',
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        duration: '',
        categoryId: suggestion.categoryId,
        subcategory: suggestion.subcategory,
        academicMeta: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSuggest = () => {
    if (!draft) return;
    const suggestion = categoriseVideo(draft.title, draft.description);
    setDraft((prev) => ({
      ...prev,
      categoryId: suggestion.categoryId,
      subcategory: suggestion.subcategory,
      academicMeta: suggestion.academicMeta || prev.academicMeta,
    }));
  };

  const handleConfirmSave = (e) => {
    e.preventDefault();
    if (!draft || !draft.title.trim()) {
      setError('Please provide a video title.');
      return;
    }
    onSaveVideo(draft);
    setUrlInput('');
    setDraft(null);
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add YouTube Video by URL"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[var(--surface-elevated)] border border-[var(--border-strong)] rounded-xl shadow-2xl overflow-hidden my-auto">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[var(--accent-editorial)]" />
            <h2 className="font-editorial text-lg font-medium text-[var(--text-primary)]">
              Add YouTube Video
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)] cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <form onSubmit={handleFetch} className="flex gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste YouTube URL (e.g. https://youtu.be/…)"
              className="flex-1 bg-[var(--surface-ground)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 disabled:opacity-50 text-xs sm:text-sm font-medium text-[var(--invert-fg)] flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Fetch Info'}
            </button>
          </form>

          {error && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {draft && (
            <form onSubmit={handleConfirmSave} className="space-y-3.5 pt-3 border-t border-[var(--border-hairline)]">
              <div className="flex gap-3 items-center">
                <img
                  src={draft.thumbnail}
                  alt="Preview"
                  className="w-28 aspect-video object-cover rounded-md ring-1 ring-[var(--thumb-ring)] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Video Title</label>
                  <input
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter video title"
                    className="w-full bg-[var(--surface-ground)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-editorial)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Channel Name</label>
                  <input
                    type="text"
                    value={draft.channelTitle}
                    onChange={(e) => setDraft({ ...draft, channelTitle: e.target.value })}
                    placeholder="Channel name"
                    className="w-full bg-[var(--surface-ground)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-editorial)]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] text-[var(--text-secondary)]">Category</label>
                    <button
                      type="button"
                      onClick={handleAutoSuggest}
                      className="text-[11px] text-[var(--accent-editorial)] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Auto-detect
                    </button>
                  </div>
                  <select
                    value={draft.categoryId}
                    onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
                    className="w-full bg-[var(--surface-ground)] border border-[var(--border-hairline)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-editorial)]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {draft.categoryId === 'academics-education' && (
                <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-[var(--surface-ground)] border border-[var(--border-hairline)]">
                  <div>
                    <label className="block text-[10px] text-[var(--text-secondary)] mb-1">Class</label>
                    <select
                      value={draft.academicMeta?.classLevel || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          academicMeta: { ...(draft.academicMeta || {}), classLevel: e.target.value },
                        })
                      }
                      className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-md px-2 py-1 text-xs text-[var(--text-primary)]"
                    >
                      <option value="">Any</option>
                      {ACADEMIC_CLASSES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-[var(--text-secondary)] mb-1">Board</label>
                    <select
                      value={draft.academicMeta?.board || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          academicMeta: { ...(draft.academicMeta || {}), board: e.target.value },
                        })
                      }
                      className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-md px-2 py-1 text-xs text-[var(--text-primary)]"
                    >
                      <option value="">Any</option>
                      {EDUCATION_BOARDS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-[var(--text-secondary)] mb-1">Subject</label>
                    <select
                      value={draft.academicMeta?.subject || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          academicMeta: { ...(draft.academicMeta || {}), subject: e.target.value },
                        })
                      }
                      className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-md px-2 py-1 text-xs text-[var(--text-primary)]"
                    >
                      <option value="">Any</option>
                      {ACADEMIC_SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[var(--accent-editorial)] hover:bg-[#ecc582] text-xs font-medium text-[var(--invert-fg)] cursor-pointer"
                >
                  Save to Library
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
