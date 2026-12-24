import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  Library,
  Clock,
  Heart,
  ListVideo,
  GraduationCap,
  Newspaper,
  Settings,
  X,
} from 'lucide-react';
import { getCategoryIcon } from '../utils/categoryIcons';

const NAV_MAIN = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
];

const NAV_LIBRARY = [
  { to: '/library', label: 'Library', icon: Library },
  { to: '/watch-later', label: 'Watch Later', icon: Clock },
  { to: '/favourites', label: 'Favourites', icon: Heart },
  { to: '/playlists', label: 'Playlists', icon: ListVideo },
];

const NAV_ACADEMICS = [
  { to: '/academics', label: 'Academics & Education', icon: GraduationCap },
  { to: '/news', label: 'Education News', icon: Newspaper },
];

export default function Sidebar({ isOpen, mobileOpen, onCloseMobile, categories = [] }) {
  const linkClass = ({ isActive }) =>
    `relative flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
      isActive
        ? 'bg-[var(--active-wash)] text-[var(--text-primary)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--hover-wash)] hover:text-[var(--text-primary)]'
    }`;

  const renderSection = (title, items) => (
    <div className="mb-3">
      {isOpen && (
        <div className="px-3 mb-1 text-[11px] font-medium text-[var(--text-muted)]">
          {title}
        </div>
      )}
      <nav className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              title={!isOpen ? item.label : undefined}
              className={linkClass}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-[var(--accent-editorial)]" />
                  )}
                  <Icon className="w-4 h-4 shrink-0" />
                  {isOpen && <span className="truncate">{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full py-3 px-2 bg-[var(--surface-ground)] border-r border-[var(--border-hairline)] overflow-y-auto">
      {renderSection('Discover', NAV_MAIN)}
      <div className="border-t border-[var(--border-hairline)] my-2 mx-2" />
      {renderSection('Collection', NAV_LIBRARY)}
      <div className="border-t border-[var(--border-hairline)] my-2 mx-2" />
      {renderSection('Study', NAV_ACADEMICS)}

      {isOpen && categories.length > 0 && (
        <>
          <div className="border-t border-[var(--border-hairline)] my-2 mx-2" />
          <div className="mb-3">
            <div className="px-3 mb-1 text-[11px] font-medium text-[var(--text-muted)]">
              Interests
            </div>
            <div className="space-y-0.5">
              {categories
                .filter((c) => c.visible !== false)
                .map((cat) => {
                  const Icon = getCategoryIcon(cat.id, cat.name);
                  return (
                    <NavLink
                      key={cat.id}
                      to={`/explore?category=${encodeURIComponent(cat.id)}`}
                      onClick={onCloseMobile}
                      className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--hover-wash)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <Icon
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: cat.color || 'var(--accent-editorial)' }}
                      />
                      <span className="truncate">{cat.name}</span>
                    </NavLink>
                  );
                })}
            </div>
          </div>
        </>
      )}

      <div className="mt-auto pt-2 border-t border-[var(--border-hairline)]">
        <NavLink
          to="/settings"
          onClick={onCloseMobile}
          title={!isOpen ? 'Settings' : undefined}
          className={linkClass}
        >
          <Settings className="w-4 h-4 shrink-0" />
          {isOpen && <span>Settings</span>}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 sticky top-14 h-[calc(100vh-3.5rem)] ${
          isOpen ? 'w-56' : 'w-16'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10 flex flex-col bg-[var(--surface-ground)] border-r border-[var(--border-hairline)]">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border-hairline)]">
              <span className="font-editorial text-lg font-medium text-[var(--text-primary)]">
                UTube
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
          </aside>
        </div>
      )}
    </>
  );
}
