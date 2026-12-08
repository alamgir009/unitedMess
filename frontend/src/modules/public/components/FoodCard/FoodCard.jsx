import { memo } from 'react';
import { HiOutlineFire, HiOutlineClock } from 'react-icons/hi2';
import { TbToolsKitchen2 } from 'react-icons/tb';

import FoodImage from '../FoodImage/FoodImage';
import Stars from '../Stars/Stars';
import { CAT_ICONS } from '../FoodConstants/FoodConstants';

const FoodCard = memo(({ food, onSelect }) => (
    <button
        type="button"
        onClick={() => onSelect(food)}
        className="group relative flex w-full flex-col rounded-2xl border border-border bg-card text-left overflow-hidden motion-safe:transition-colors motion-safe:duration-150 hover:border-border-strong cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring contain-content"
    >
        <div className="relative aspect-[4/3] w-full min-h-[180px] overflow-hidden bg-muted rounded-t-2xl shrink-0">
            <FoodImage
                src={food.image}
                alt={food.name}
                className="w-full h-full object-cover object-center motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
            />

            {food.tag && (
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/80 text-white text-[10px] font-bold uppercase tracking-wider border border-white/15 pointer-events-none">
                    {food.tag}
                </span>
            )}

            <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/80 text-white text-[10px] font-semibold border border-white/15 pointer-events-none">
                {CAT_ICONS[food.category]}
                {food.category}
            </span>
        </div>

        <div className="p-4 flex w-full flex-col gap-2 flex-1">
            <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-foreground text-sm sm:text-base line-clamp-1 leading-tight">{food.name}</h3>
                <Stars rating={food.rating} />
            </div>

            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1">
                {food.description}
            </p>

            <div className="flex items-center gap-3 pt-2 border-t border-border text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                    <HiOutlineFire className="w-3.5 h-3.5 text-warning-text" />
                    {food.cal} kcal
                </span>
                <span className="w-px h-3 bg-border" aria-hidden="true" />
                <span className="inline-flex items-center gap-1">
                    <HiOutlineClock className="w-3.5 h-3.5 text-info-text" />
                    {food.prep}
                </span>
                <span className="ml-auto text-primary text-xs font-semibold flex items-center gap-0.5 opacity-0 group-hover:opacity-100 motion-safe:transition-opacity motion-safe:duration-150">
                    View <TbToolsKitchen2 className="w-3.5 h-3.5" />
                </span>
            </div>
        </div>
    </button>
));

FoodCard.displayName = 'FoodCard';
export default FoodCard;
