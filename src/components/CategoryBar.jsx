import { getCategoryIcon } from '../utils/categoryIcons';

export default function CategoryBar({
  categories = [],
  selectedCategory,
  onSelectCategory,
  showAll = true,
}) {
  const visibleCategories = categories.filter((c) => c.visible !== false);

  return (
    <div className="flex items-center gap-1.5 flex-wrap py-1">
      {showAll && (
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)]'
          }`}
        >
          All Interests
        </button>
      )}
      {visibleCategories.map((cat) => {
        const active = selectedCategory === cat.id;
        const Icon = getCategoryIcon(cat.id, cat.name);
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-wash)]'
            }`}
          >
            <Icon
              className="w-3.5 h-3.5 shrink-0"
              style={{
                color: active ? 'var(--invert-fg)' : cat.color || 'var(--accent-editorial)',
              }}
            />
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
