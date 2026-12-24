import { useEffect, useState } from 'react';
import { Menu, Plus, Settings, Play, Sun, Moon, Snowflake, Download } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import SearchBar from './SearchBar';

export default function Header({
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  onOpenImportModal,
  hasApiKey,
  theme = 'dark',
  onToggleTheme,
}) {
  const navigate = useNavigate();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleInstalled = () => setInstallPrompt(null);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleSearchSubmit = (q) => {
    if (q.trim()) {
      navigate(`/explore?q=${encodeURIComponent(q.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-14 bg-[var(--surface-ground)]/95 backdrop-blur-sm border-b border-[var(--border-hairline)] px-3 sm:px-5 flex items-center justify-between gap-4">
      {/* Left: Menu + Brand */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)] transition-colors cursor-pointer"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded-md bg-[var(--invert-bg)] text-[var(--invert-fg)] flex items-center justify-center transition-transform group-hover:scale-105">
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </div>
          <span className="hidden sm:inline font-editorial text-lg font-medium tracking-tight text-[var(--text-primary)]">
            UTube
          </span>
        </Link>
      </div>

      {/* Center: Global Search */}
      <div className="flex-1 flex justify-center max-w-xl min-w-0">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          onSubmit={handleSearchSubmit}
        />
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {installPrompt && (
          <button
            type="button"
            onClick={handleInstallApp}
            title="Install UTube as an app"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--accent-editorial)]/40 bg-[var(--accent-editorial)]/10 hover:bg-[var(--accent-editorial)]/20 text-xs font-medium text-[var(--accent-editorial)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Install App</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenImportModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--invert-bg)] hover:opacity-90 text-xs font-medium text-[var(--invert-fg)] transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Add URL</span>
        </button>

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Switch to light mode'
                : theme === 'light'
                  ? 'Switch to Christmas theme'
                  : 'Switch to dark mode'
            }
            title={
              theme === 'dark'
                ? 'Switch to light mode'
                : theme === 'light'
                  ? 'Switch to Christmas theme'
                  : 'Switch to dark mode'
            }
            className="p-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5" />
            ) : theme === 'light' ? (
              <Snowflake className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        <Link
          to="/settings"
          title={hasApiKey ? 'YouTube API Key Configured' : 'Configure YouTube API Key'}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              hasApiKey ? 'bg-emerald-500' : 'bg-[var(--accent-editorial)]'
            }`}
          />
          <Settings className="w-3.5 h-3.5" />
        </Link>
      </div>
    </header>
  );
}
