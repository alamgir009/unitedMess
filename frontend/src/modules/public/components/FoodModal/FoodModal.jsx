import { memo, useId } from 'react';
import { HiOutlineFire, HiOutlineClock, HiOutlineXMark } from 'react-icons/hi2';
import { Modal, Badge } from '@/shared/components/ui';

import FoodImage from '../FoodImage/FoodImage';
import Stars from '../Stars/Stars';
import { CAT_ICONS } from '../FoodConstants/FoodConstants';

const FoodModal = memo(({ food, onClose }) => {
  const titleId = useId();
  if (!food) return null;

  return (
    <Modal
      isOpen={Boolean(food)}
      onClose={onClose}
      showCloseButton={false}
      accentColor="none"
      size="md"
      mobileSheet
      ariaLabelledBy={titleId}
      className="max-w-[32rem] [&_[data-modal-body]]:!p-0"
    >
      <div className="flex w-full flex-col">
        {/* Clean Edge-to-Edge Dish Photography */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-muted)]">
          <FoodImage
            src={food.image}
            alt={food.name}
            className="h-full w-full object-cover object-center"
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-primary)] [box-shadow:var(--elevation-2)] motion-safe:transition-colors hover:bg-[var(--bg-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
            aria-label="Close dialog"
          >
            <HiOutlineXMark className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Structured HIG/M3 Content Hierarchy */}
        <div className="space-y-4 p-5 sm:p-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-caption font-medium text-[var(--text-secondary)]">
                  <span className="text-[var(--text-tertiary)]" aria-hidden="true">
                    {CAT_ICONS[food.category]}
                  </span>
                  {food.category}
                </span>
                {food.tag && (
                  <Badge variant="primary" size="sm">
                    {food.tag}
                  </Badge>
                )}
              </div>

              <Stars rating={food.rating} showOutOf />
            </div>

            <h2
              id={titleId}
              className="text-xl font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              {food.name}
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {food.description}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--warning-border)] bg-[var(--warning-bg)] text-[var(--warning-text)]">
                <HiOutlineFire className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-caption font-medium text-[var(--text-secondary)]">Calories</p>
                <p className="truncate text-sm font-bold tabular-nums text-[var(--text-primary)] sm:text-base">
                  {food.cal} kcal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--info-border)] bg-[var(--info-bg)] text-[var(--info-text)]">
                <HiOutlineClock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-caption font-medium text-[var(--text-secondary)]">Prep Time</p>
                <p className="truncate text-sm font-bold tabular-nums text-[var(--text-primary)] sm:text-base">
                  {food.prep}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
});

FoodModal.displayName = 'FoodModal';
export default FoodModal;
