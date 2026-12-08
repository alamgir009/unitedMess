import { Search, X, SlidersHorizontal } from 'lucide-react';
import Input from '../primitives/Input';

const SearchBar = ({
  searchQuery,
  onSearchChange,
  placeholder = 'Search...',
  filteredCount = 0,
  totalCount = 0,
  showFilters,
  onToggleFilters,
  hasActive,
  onClearFilters,
  children,
}) => {
  return (
  <div className="group relative flex flex-col rounded-lg surface-elevated border border-border depth-top overflow-hidden transition-shadow duration-150">
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2.5">
      <div className="flex-1 min-w-0">
        <Input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label={placeholder}
          leftIcon={<Search className="w-4 h-4 text-muted-foreground" />}
          clearable={!!searchQuery}
          onClear={() => onSearchChange('')}
          rightIcon={
            !searchQuery ? (
              <div className="hidden sm:flex items-center gap-1 pointer-events-none searchbar-kbd">
                <kbd className="text-[11px] font-sans text-muted-foreground bg-muted rounded-xs px-1.5 py-0.5 leading-none">
                  <span className="text-[10px]">⌘</span>K
                </kbd>
              </div>
            ) : null
          }
        />
      </div>

      <div className="flex flex-row items-center gap-2 flex-shrink-0">
        {(totalCount > 0 || filteredCount > 0) && (
          <span className="text-xs text-muted-foreground font-medium hidden sm:block tabular-nums">
            {filteredCount} / {totalCount}
          </span>
        )}

        <button
          onClick={onToggleFilters}
          aria-label="Toggle filters"
          aria-expanded={showFilters}
          className={`touch-target relative h-10 px-3.5 rounded-lg text-sm font-semibold flex items-center gap-1.5 ${
            showFilters || hasActive
              ? 'bg-tint text-tint-text outline outline-2 outline-offset-0 outline-[color:var(--focus)] focus-visible:outline-offset-2'
              : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-secondary'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {hasActive && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-primary" />
          )}
        </button>

        {hasActive && (
          <button
            onClick={onClearFilters}
            aria-label="Clear all filters"
            className="touch-target h-10 px-3 rounded-lg bg-destructive/10 text-destructive text-xs font-bold hover:bg-destructive/20 transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        )}
      </div>
    </div>

    <div
      inert={showFilters ? undefined : ''}
      aria-hidden={!showFilters || undefined}
      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
        showFilters ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="overflow-hidden">
        <div className="p-3">
          {children}
        </div>
      </div>
    </div>
  </div>
  );
};

SearchBar.displayName = 'SearchBar';
export default SearchBar;
