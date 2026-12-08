import { memo } from 'react';
import { HiOutlineFire, HiOutlineClock, HiOutlineChevronRight } from 'react-icons/hi2';

import FoodImage from '../FoodImage/FoodImage';
import Stars from '../Stars/Stars';
import { CAT_ICONS } from '../FoodConstants/FoodConstants';

const FoodCard = memo(({ food, onSelect }) => (
    <button
        type="button"
        onClick={() => onSelect(food)}
        className="group relative flex w-full flex-col overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--border-default)] bg-[var(--bg-elevated)] text-left [box-shadow:var(--elevation-1)] motion-safe:transition-[border-color,box-shadow] motion-safe:duration-[180ms] ease-out hover:border-[var(--border-strong)] hover:[box-shadow:var(--elevation-3)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] contain-content"
    >
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-muted)]">
            <FoodImage
                src={food.image}
                alt={food.name}
                className="h-full w-full object-cover object-center motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
            />

            {food.tag && (
                <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-caption font-semibold text-[var(--text-primary)] [box-shadow:var(--elevation-1)]">
                    {food.tag}
                </span>
            )}
        </div>

        <div className="flex w-full flex-1 flex-col gap-2.5 p-4">
            <div className="flex items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-caption font-medium text-[var(--text-secondary)]">
                    <span className="shrink-0 text-[var(--text-tertiary)]" aria-hidden="true">
                        {CAT_ICONS[food.category]}
                    </span>
                    <span className="truncate">{food.category}</span>
                </span>
                <Stars rating={food.rating} />
            </div>

            <h3 className="line-clamp-1 text-base font-semibold leading-snug tracking-tight text-[var(--text-primary)] motion-safe:transition-colors group-hover:text-[var(--brand-hover)]">
                {food.name}
            </h3>

            <p className="min-h-[2.625rem] line-clamp-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {food.description}
            </p>

            <div className="mt-auto flex items-center gap-2.5 border-t border-[var(--border-subtle)] pt-3 text-caption font-medium tabular-nums text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                    <HiOutlineFire className="h-3.5 w-3.5 shrink-0 text-[var(--warning-text)]" aria-hidden="true" />
                    {food.cal} kcal
                </span>
                <span className="h-3 w-px bg-[var(--border-default)]" aria-hidden="true" />
                <span className="inline-flex items-center gap-1">
                    <HiOutlineClock className="h-3.5 w-3.5 shrink-0 text-[var(--info-text)]" aria-hidden="true" />
                    {food.prep}
                </span>
                <span className="ml-auto inline-flex items-center gap-0.5 font-semibold text-[var(--text-tertiary)] motion-safe:transition-colors group-hover:text-[var(--brand-hover)]">
                    Details
                    <HiOutlineChevronRight className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
            </div>
        </div>
    </button>
));

FoodCard.displayName = 'FoodCard';
export default FoodCard;
