import { useState, useMemo, useCallback } from 'react';
import { TbToolsKitchen2 } from 'react-icons/tb';

import Hero from '../../components/Hero/Hero';
import FoodCard from '../../components/FoodCard/FoodCard';
import FoodModal from '../../components/FoodModal/FoodModal';
import { FOODS } from '../../components/FoodConstants/FoodConstants';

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
                f.description.toLowerCase().includes(q);
            return matchCat && matchSearch;
        });
    }, [activeCategory, search]);

    const handleSearchChange = useCallback((v) => setSearch(v), []);
    const handleCategoryChange = useCallback((c) => setActiveCategory(c), []);
    const handleSelect = useCallback((f) => setSelectedFood(f), []);
    const handleClose = useCallback(() => setSelectedFood(null), []);

    return (
        <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
            <div className="relative z-10">
                <Hero
                    totalCount={FOODS.length}
                    search={search}
                    onSearchChange={handleSearchChange}
                    activeCategory={activeCategory}
                    onCategoryChange={handleCategoryChange}
                />

                <section className="px-4 sm:px-6 pb-12 sm:pb-16">
                    <div className="max-w-[1280px] mx-auto">

                        <p
                            className="text-caption font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-5 sm:mb-6 text-center"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            {filtered.length} dish{filtered.length !== 1 ? 'es' : ''}
                            {activeCategory !== 'All' && ` in ${activeCategory}`}
                            {search && ` matching "${search}"`}
                        </p>

                        {filtered.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 content-visibility-auto">
                                {filtered.map((food) => (
                                    <FoodCard
                                        key={food.id}
                                        food={food}
                                        onSelect={handleSelect}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="card-base rounded-xl p-8 sm:p-10 text-center">
                                <TbToolsKitchen2 className="w-12 h-12 sm:w-14 sm:h-14 text-muted-foreground/30 mx-auto mb-3" />
                                <p className="text-sm text-muted-foreground font-medium">
                                    No dishes found. Try a different search.
                                </p>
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
