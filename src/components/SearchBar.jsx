import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search videos, channels, notes, or classes…',
  className = '',
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex items-center w-full max-w-xl ${className}`}
    >
      <div className="relative flex-1 flex items-center bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus-within:border-[var(--accent-editorial)] rounded-full transition-colors">
        <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3.5 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search UTube"
          className="w-full bg-transparent py-1.5 pl-9 pr-16 text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {value ? (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Clear search"
              className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] bg-[var(--hover-wash)] border border-[var(--border-hairline)] rounded">
              /
            </kbd>
          )}
          <button
            type="submit"
            aria-label="Submit search"
            className="px-2.5 py-1 rounded-full bg-[var(--active-wash)] hover:bg-[var(--surface-subtle)] text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Go
          </button>
        </div>
      </div>
    </form>
  );
}
