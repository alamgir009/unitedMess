import { useState, useMemo, useCallback } from 'react';
import { TbToolsKitchen2 } from 'react-icons/tb';
import { Button } from '@/shared/components/ui';

import Hero from '../../components/Hero/Hero';
import FoodCard from '../../components/FoodCard/FoodCard';
import FoodModal from '../../components/FoodModal/FoodModal';
import { FOODS } from '../../components/FoodConstants/FoodConstants';

const CATEGORY_COUNTS = FOODS.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
}, {});

const FoodGalleryPage = () => {
    const [activeCategory, setActiveCategory] = useState('All');
    const [selectedFood, setSelectedFood] = useState(null);
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        if (!q && activeCategory === 'All') return FOODS;
        return FOODS.filter((f) => {
            const matchCat = activeCategory === 'All' || f.category === activeCategory;
            const matchSearch = !q ||
                f.name.toLowerCase().includes(q) ||
                f.description.toLowerCase().includes(q) ||
                (f.tag && f.tag.toLowerCase().includes(q));
            return matchCat && matchSearch;
        });
    }, [activeCategory, search]);

    const handleSearchChange = useCallback((v) => setSearch(v), []);
    const handleCategoryChange = useCallback((c) => setActiveCategory(c), []);
    const handleSelect = useCallback((f) => setSelectedFood(f), []);
    const handleClose = useCallback(() => setSelectedFood(null), []);
    const handleReset = useCallback(() => {
        setActiveCategory('All');
        setSearch('');
    }, []);

    return (
        <div className="relative min-h-screen overflow-x-clip bg-background text-foreground">
            <div className="relative z-10">
                <Hero
                    totalCount={FOODS.length}
                    filteredCount={filtered.length}
                    categoryCounts={CATEGORY_COUNTS}
                    search={search}
                    onSearchChange={handleSearchChange}
                    activeCategory={activeCategory}
                    onCategoryChange={handleCategoryChange}
                />

                <section className="px-[var(--container-px)] pb-14 sm:pb-20">
                    <div className="mx-auto max-w-[var(--content-max-width)]">
                        {filtered.length > 0 ? (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4 content-visibility-auto">
                                {filtered.map((food) => (
                                    <FoodCard
                                        key={food.id}
                                        food={food}
                                        onSelect={handleSelect}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="mx-auto flex max-w-md flex-col items-center rounded-[var(--radius-2xl)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-8 text-center [box-shadow:var(--elevation-1)] sm:p-10">
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-tertiary)]">
                                    <TbToolsKitchen2 className="h-6 w-6" aria-hidden="true" />
                                </div>
                                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                                    No matching dishes
                                </h2>
                                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                    Try clearing your search term or switching back to all categories.
                                </p>
                                <Button variant="secondary" size="sm" onClick={handleReset} className="mt-4">
                                    Reset filters
                                </Button>
                            </div>
                        )}
                    </div>
                </section>

                {selectedFood && (
                    <FoodModal food={selectedFood} onClose={handleClose} />
                )}
            </div>
        </div>
    );
};

export default FoodGalleryPage;
