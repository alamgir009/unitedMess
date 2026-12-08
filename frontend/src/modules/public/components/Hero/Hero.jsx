import { memo } from 'react';
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2';
import { TbToolsKitchen2 } from 'react-icons/tb';
import { Input } from '@/shared/components/ui';
import { CAT_ICONS, CATEGORIES } from '../FoodConstants/FoodConstants';

const Hero = memo(({
    totalCount,
    filteredCount = totalCount,
    categoryCounts = {},
    search,
    onSearchChange,
    activeCategory,
    onCategoryChange,
}) => (
    <header className="relative z-10 px-[var(--container-px)] pt-7 pb-5 sm:pt-10 sm:pb-6">
        <div className="mx-auto flex max-w-[var(--content-max-width)] flex-col gap-6 sm:gap-7">
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center animate-fade-in-up">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-1 text-caption font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)] [box-shadow:var(--elevation-1)]">
                    <TbToolsKitchen2 className="h-3.5 w-3.5 text-[var(--brand-hover)]" aria-hidden="true" />
                    <span>{totalCount} curated dishes</span>
                </div>

                <h1 className="max-w-2xl text-display font-bold leading-[1.06] tracking-tight text-[var(--text-primary)]">
                    Mess <span className="text-primary">Food Gallery</span>
                </h1>

                <p className="max-w-xl text-body-lg leading-[1.75] text-[var(--text-secondary)]">
                    Every dish crafted with care — from everyday breakfasts to festive spreads.
                </p>
            </div>

            {/* Unified M3 / HIG Filter & Search Bar aligned to gallery container */}
            <div className="flex flex-col gap-3 rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-2.5 [box-shadow:var(--elevation-1)] sm:p-3 lg:flex-row lg:items-center lg:justify-between">
                <div
                    className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    role="group"
                    aria-label="Filter by category"
                >
                    {CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat;
                        const count = cat === 'All' ? totalCount : (categoryCounts[cat] ?? 0);
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => onCategoryChange(cat)}
                                aria-pressed={isActive}
                                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[var(--radius-md)] border px-3 py-1.5 text-sm font-medium motion-safe:transition-[background-color,border-color,color] motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] sm:min-h-[38px] ${
                                    isActive
                                        ? 'border-[var(--btn-primary-border)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-label)] [box-shadow:var(--elevation-1)]'
                                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                <span aria-hidden="true">{CAT_ICONS[cat]}</span>
                                <span>{cat}</span>
                                <span
                                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none ${
                                        isActive
                                            ? 'bg-[var(--btn-primary-active-bg)] text-[var(--btn-primary-label)]'
                                            : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2.5 lg:w-80 lg:shrink-0">
                    <div className="min-w-0 flex-1">
                        <Input
                            type="search"
                            placeholder="Search dishes or ingredients…"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            onClear={() => onSearchChange('')}
                            clearable
                            aria-label="Search dishes"
                            leftIcon={<HiOutlineMagnifyingGlass className="h-4 w-4 text-[var(--text-tertiary)]" aria-hidden="true" />}
                        />
                    </div>
                </div>
            </div>

            <div
                className="flex flex-wrap items-center justify-between gap-2 px-1 text-caption font-medium text-[var(--text-secondary)]"
                aria-live="polite"
                aria-atomic="true"
            >
                <span className="tabular-nums">
                    Showing {filteredCount} of {totalCount} dish{totalCount !== 1 ? 'es' : ''}
                    {activeCategory !== 'All' && ` in ${activeCategory}`}
                    {search && ` matching "${search}"`}
                </span>
                {(activeCategory !== 'All' || search) && (
                    <button
                        type="button"
                        onClick={() => {
                            onCategoryChange('All');
                            onSearchChange('');
                        }}
                        className="font-semibold text-[var(--brand-hover)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] rounded-[var(--radius-xs)] px-1"
                    >
                        Reset filters
                    </button>
                )}
            </div>
        </div>
    </header>
));

Hero.displayName = 'Hero';
export default Hero;
