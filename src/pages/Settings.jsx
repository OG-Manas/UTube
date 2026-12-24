import { useState } from 'react';
import {
  KeyRound,
  Download,
  Upload,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle2,
  Shield,
  GraduationCap,
  Sun,
  Moon,
  Snowflake,
  Copy,
} from 'lucide-react';
import { storage } from '../services/storage';
import {
  ACADEMIC_CLASSES,
  EDUCATION_BOARDS,
  ACADEMIC_SUBJECTS,
} from '../data/categories';

export default function Settings({
  settings,
  setSettings,
  categories,
  onAddCategory,
  onRenameCategory,
  onToggleCategoryVisibility,
  onRemoveCategory,
  onAddSubcategory,
  onRemoveSubcategory,
  onResetCategories,
  onReloadFromStorage,
}) {
  const isProxyManaged = Boolean((import.meta?.env?.VITE_YOUTUBE_PROXY_URL || '').trim());
  const [apiKeyInput, setApiKeyInput] = useState(settings.youtubeApiKey || '');
  const [proxyUrlInput, setProxyUrlInput] = useState(settings.youtubeProxyUrl || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');

  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#e2b76e');
  const [newSubInputs, setNewSubInputs] = useState({});

  const showToast = (msg) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(''), 2500);
  };

  const handleSaveApiKey = (e) => {
    e.preventDefault();
    setSettings((prev) => ({
      ...prev,
      youtubeApiKey: apiKeyInput.trim(),
      youtubeProxyUrl: proxyUrlInput.trim(),
    }));
    showToast('YouTube API settings saved locally.');
  };

  const handleAcademicChange = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      academic: {
        ...prev.academic,
        [field]: value,
      },
    }));
  };

  const handleToggleAcademicArray = (field, item) => {
    const current = settings.academic?.[field] || [];
    const next = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item];
    handleAcademicChange(field, next);
  };

  const handleExport = () => {
    const data = storage.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `utube-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Library exported as JSON.');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        storage.importAll(parsed);
        onReloadFromStorage();
        showToast('Library imported successfully.');
      } catch (err) {
        alert(`Failed to import backup: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl space-y-10 pb-16">
      <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            Settings & Personalisation
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            {isProxyManaged
              ? 'Configure your appearance, interests, academic profile, and local backups.'
              : 'Configure your YouTube API key, interests, academic profile, and local backups.'}
          </p>
        </div>

        {savedBanner && (
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {savedBanner}
          </span>
        )}
      </div>

      {/* 0. Appearance (Dark / Light Mode) */}
      <section className="space-y-3 pb-8 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2 text-[var(--text-primary)] font-editorial text-xl font-medium">
          {settings.theme === 'light' ? (
            <Sun className="w-4.5 h-4.5 text-[var(--accent-editorial)]" />
          ) : settings.theme === 'christmas' ? (
            <Snowflake className="w-4.5 h-4.5 text-[var(--accent-editorial)]" />
          ) : (
            <Moon className="w-4.5 h-4.5 text-[var(--accent-editorial)]" />
          )}
          Appearance
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Choose between Obsidian Dark, Archival Light, or festive Christmas Pine &amp; Gold.
        </p>
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setSettings((prev) => ({ ...prev, theme: 'dark' }));
              showToast('Dark mode enabled.');
            }}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
              settings.theme !== 'light' && settings.theme !== 'christmas'
                ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                : 'border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            Dark Mode
          </button>
          <button
            type="button"
            onClick={() => {
              setSettings((prev) => ({ ...prev, theme: 'light' }));
              showToast('Light mode enabled.');
            }}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
              settings.theme === 'light'
                ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                : 'border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Light Mode
          </button>
          <button
            type="button"
            onClick={() => {
              setSettings((prev) => ({ ...prev, theme: 'christmas' }));
              showToast('Christmas theme enabled! Merry Christmas.');
            }}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
              settings.theme === 'christmas'
                ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                : 'border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            Christmas
          </button>
        </div>

        <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
              Discovery Video Language
            </label>
            <select
              value={settings.videoLanguage || 'both'}
              onChange={(e) => {
                setSettings((prev) => ({ ...prev, videoLanguage: e.target.value }));
                showToast('Video language preference updated.');
              }}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="both">Hindi &amp; English Only (Default)</option>
              <option value="en">English Only</option>
              <option value="hi">Hindi Only</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
              Video Player
            </label>
            <select
              value={settings.playerMode || 'hybrid'}
              onChange={(e) => {
                setSettings((prev) => ({ ...prev, playerMode: e.target.value }));
                showToast('Video player updated.');
              }}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="hybrid">Hybrid (YouTube Controls + UTube Bar)</option>
              <option value="vidstack">Vidstack Player</option>
            </select>
          </div>
        </div>
      </section>

      {/* 1. YouTube Data API v3 (hidden in proxy-managed production builds) */}
      {!isProxyManaged && (
      <section className="space-y-3 pb-8 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2 text-[var(--text-primary)] font-editorial text-xl font-medium">
          <KeyRound className="w-4.5 h-4.5 text-[var(--accent-editorial)]" />
          YouTube Data API v3
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          For commercial/store builds, point to your backend proxy (<code>npm run proxy</code>) so
          no API key is stored in the app. For personal local use, you can paste a key into browser{' '}
          <code>localStorage</code>.
        </p>
        <form onSubmit={handleSaveApiKey} className="space-y-2.5 pt-1">
          <input
            type="url"
            value={proxyUrlInput}
            onChange={(e) => setProxyUrlInput(e.target.value)}
            placeholder="Backend Proxy URL (e.g. https://api.yourdomain.com/api/youtube)"
            className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] outline-none"
          />
          <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 flex items-center">
            <input
              type={showApiKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste your YouTube Data API v3 key (AIza…)"
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus:border-[var(--accent-editorial)] rounded-lg pl-3.5 pr-16 py-2 text-xs sm:text-sm text-[var(--text-primary)] outline-none"
            />
            <div className="absolute right-2 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowApiKey((prev) => !prev)}
                title={showApiKey ? 'Hide key' : 'Show key'}
                className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showApiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              {apiKeyInput && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(apiKeyInput);
                    showToast('API key copied to clipboard.');
                  }}
                  title="Copy key"
                  className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 text-xs sm:text-sm font-medium text-[var(--invert-fg)] cursor-pointer"
          >
            Save Settings
          </button>
          </div>
        </form>
      </section>
      )}

      {/* 2. Manage Interests & Categories */}
      <section className="space-y-4 pb-8 border-b border-[var(--border-hairline)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
              Interests & Categories
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Add, rename, hide, or customise categories and subcategories.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetCategories();
              showToast('Default categories restored.');
            }}
            className="px-3 py-1.5 rounded-full border border-[var(--border-hairline)] hover:bg-[var(--hover-wash)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCatName.trim()) return;
            onAddCategory(newCatName, '', newCatColor);
            setNewCatName('');
            showToast('Category added.');
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name…"
            className="flex-1 min-w-[200px] bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
          />
          <input
            type="color"
            value={newCatColor}
            onChange={(e) => setNewCatColor(e.target.value)}
            className="w-9 h-9 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] cursor-pointer"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[var(--invert-bg)] hover:opacity-90 text-xs font-medium text-[var(--invert-fg)] flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </form>

        <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
          {categories.map((cat) => (
            <div key={cat.id} className="py-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color || '#e2b76e' }}
                  />
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) => onRenameCategory(cat.id, e.target.value)}
                    className="bg-transparent border-b border-transparent focus:border-[var(--accent-editorial)] text-sm font-medium text-[var(--text-primary)] outline-none w-full"
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleCategoryVisibility(cat.id)}
                    title={cat.visible === false ? 'Show category' : 'Hide category'}
                    className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {cat.visible === false ? (
                      <EyeOff className="w-4 h-4 text-[var(--accent-editorial)]" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveCategory(cat.id)}
                    title="Remove category"
                    className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pl-5">
                {cat.subcategories?.map((sub) => (
                  <span
                    key={sub}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--hover-wash)] border border-[var(--border-hairline)] text-[11px] text-[var(--text-secondary)]"
                  >
                    {sub}
                    <button
                      type="button"
                      onClick={() => onRemoveSubcategory(cat.id, sub)}
                      className="text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const val = newSubInputs[cat.id] || '';
                    if (!val.trim()) return;
                    onAddSubcategory(cat.id, val);
                    setNewSubInputs((prev) => ({ ...prev, [cat.id]: '' }));
                    showToast('Subcategory added.');
                  }}
                  className="inline-flex items-center gap-1"
                >
                  <input
                    type="text"
                    value={newSubInputs[cat.id] || ''}
                    onChange={(e) =>
                      setNewSubInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                    }
                    placeholder="New subcategory…"
                    className="bg-[var(--surface-elevated)] border border-[var(--border-strong)] focus:border-[var(--accent-editorial)] rounded-full px-2.5 py-0.5 text-[11px] text-[var(--text-primary)] placeholder-[var(--text-muted)] w-32 outline-none"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-0.5 rounded-full bg-[var(--invert-bg)] hover:opacity-90 text-[11px] font-medium text-[var(--invert-fg)] flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Add
                  </button>
                </form>

                {['Class 9', 'Basics', 'Basics to Advanced']
                  .filter((preset) => !cat.subcategories?.includes(preset))
                  .map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        onAddSubcategory(cat.id, preset);
                        showToast(`Added "${preset}".`);
                      }}
                      className="px-2 py-0.5 rounded-full border border-dashed border-white/[0.14] hover:border-[var(--accent-editorial)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent-editorial)] transition-colors cursor-pointer"
                    >
                      + {preset}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Academic Preferences */}
      <section className="space-y-4 pb-8 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2 text-[var(--text-primary)] font-editorial text-xl font-medium">
          <GraduationCap className="w-4.5 h-4.5 text-[var(--accent-editorial)]" />
          Academic Preferences
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Current Class</label>
            <select
              value={settings.academic?.currentClass || 'Class 11'}
              onChange={(e) => handleAcademicChange('currentClass', e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              {ACADEMIC_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Education Board</label>
            <select
              value={settings.academic?.board || 'CBSE'}
              onChange={(e) => handleAcademicChange('board', e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              {EDUCATION_BOARDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Preferred Language</label>
            <select
              value={settings.academic?.language || 'English'}
              onChange={(e) => handleAcademicChange('language', e.target.value)}
              className="w-full bg-[var(--surface-elevated)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Bilingual (Hinglish)">Bilingual (Hinglish)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-[var(--text-secondary)] mb-1.5">Subjects of Interest</label>
          <div className="flex flex-wrap gap-1.5">
            {ACADEMIC_SUBJECTS.map((sub) => {
              const active = settings.academic?.subjects?.includes(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => handleToggleAcademicArray('subjects', sub)}
                  className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)] font-medium'
                      : 'border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Export / Import */}
      <section className="space-y-3 pb-8 border-b border-[var(--border-hairline)]">
        <h2 className="font-editorial text-xl font-medium text-[var(--text-primary)]">
          Backup & Restore
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Export your saved videos, playlists, categories, and notes to JSON, or restore from a
          previous backup. API keys are excluded from exports.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--accent-editorial)]" />
            Export JSON
          </button>

          <label className="px-4 py-2 rounded-full border border-[var(--border-strong)] hover:bg-[var(--hover-wash)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[var(--accent-editorial)]" />
            Import JSON
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </section>

      {/* 5. Compliance */}
      <section className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
        <div className="flex items-center gap-2 text-[var(--text-secondary)] font-medium">
          <Shield className="w-4 h-4 text-emerald-400" />
          Compliance & Data Processing
        </div>
        <p>
          UTube uses only the official YouTube Data API v3, official YouTube oEmbed metadata, and
          the official YouTube IFrame Player API. Videos are never downloaded or rehosted, and
          official thumbnails are displayed without modification.
        </p>
      </section>
    </div>
  );
}
