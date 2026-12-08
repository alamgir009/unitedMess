import React, { useCallback, useMemo } from 'react';
import {
    HiOutlineSun,
    HiOutlineMoon,
    HiOutlineNoSymbol,
    HiOutlineSparkles,
    HiOutlineUserGroup,
    HiOutlineCalendarDays,
    HiOutlinePencilSquare,
    HiOutlineTrash,
    HiOutlineUser,
    HiOutlineSquares2X2,
} from 'react-icons/hi2';
import { Button, Checkbox as SharedCheckbox } from '@/shared/components/ui';
import {
    RecordCardFooter,
    RecordCardHeader,
    RecordCardShell,
    RecordEmptyState,
    RecordMemberStrip,
    RecordRemarks,
    RecordRowShell,
} from '@/shared/components/ui/RecordCard/RecordCard';
import { formatSmartDateTime } from '@/core/utils/helpers/date.helper';

const TYPE = {
    day: {
        Icon: HiOutlineSun,
        label: 'Day',
        pill: 'bg-slot-day-bg text-slot-day-text ring-1 ring-slot-day-border',
    },
    night: {
        Icon: HiOutlineMoon,
        label: 'Night',
        pill: 'bg-slot-night-bg text-slot-night-text ring-1 ring-slot-night-border',
    },
    both: {
        Icon: HiOutlineSparkles,
        label: 'Both',
        pill: 'bg-slot-both-bg text-slot-both-text ring-1 ring-slot-both-border',
    },
    off: {
        Icon: HiOutlineNoSymbol,
        label: 'Off',
        pill: 'bg-slot-off-bg text-slot-off-text ring-1 ring-slot-off-border',
    },
};

const Checkbox = React.memo(({ checked, indeterminate, onChange, 'aria-label': ariaLabel, stopPropagation }) => (
    <span onClick={(e) => { if (stopPropagation) e.stopPropagation(); }} className="inline-flex items-center shrink-0">
        <SharedCheckbox
            size="sm"
            checked={checked}
            indeterminate={indeterminate}
            onChange={onChange}
            aria-label={ariaLabel}
        />
    </span>
));
Checkbox.displayName = 'Checkbox';

const MealCard = React.memo(React.forwardRef(({ meal, onEdit, onDelete, isAdmin, isSelected, onToggleSelect }, ref) => {
    const cfg = TYPE[meal.type] || TYPE.both;
    const { Icon } = cfg;
    const date = formatSmartDateTime(meal.date, meal.createdAt);
    const totalMeals = Number(meal.mealCount) || 0;
    const guestCount = Number(meal.guestCount) || 0;

    const handleCheckboxChange = useCallback(() => {
        onToggleSelect(meal._id);
    }, [onToggleSelect, meal._id]);

    const handleCardClick = useCallback((e) => {
        if (e.target.closest('button, input, a, label')) return;
        onToggleSelect(meal._id);
    }, [onToggleSelect, meal._id]);

    return (
        <RecordCardShell
            ref={ref}
            selected={isSelected}
            onClick={handleCardClick}
            className="cursor-default"
        >
            <RecordCardHeader
                left={
                    <>
                        <Checkbox
                            checked={isSelected}
                            onChange={handleCheckboxChange}
                            aria-label={`Select meal on ${date.primary}`}
                            stopPropagation
                        />
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] leading-4 font-bold uppercase tracking-wider ${cfg.pill}`}>
                            <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                            {cfg.label}
                        </span>
                    </>
                }
                date={date}
            />

            <div className="flex items-center gap-2 px-4 mt-3 flex-wrap">
                <div className="inline-flex items-baseline gap-1.5 px-2.5 py-1 rounded-[var(--radius-md)] bg-[var(--bg-muted)] ring-1 ring-[var(--border-subtle)]">
                    <span className="text-lg font-bold tabular-nums text-foreground leading-none">{totalMeals}</span>
                    <span className="text-xs font-medium text-muted-foreground">
                        {totalMeals !== 1 ? 'meals' : 'meal'}
                    </span>
                </div>
                {guestCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning-bg text-warning-text ring-1 ring-warning-border text-xs font-semibold tabular-nums">
                        <HiOutlineUserGroup className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        +{guestCount} guest
                    </span>
                )}
            </div>

            {isAdmin && <RecordMemberStrip user={meal.user} />}
            <RecordRemarks remarks={meal.remarks} />

            <RecordCardFooter>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); onEdit(meal); }}
                    className="flex-1 min-w-[76px]"
                >
                    <HiOutlinePencilSquare className="w-4 h-4" aria-hidden="true" />
                    Edit
                </Button>
                <Button
                    variant="danger"
                    size="sm"
                    iconOnly
                    onClick={(e) => { e.stopPropagation(); onDelete(meal); }}
                    aria-label="Delete meal"
                >
                    <HiOutlineTrash className="w-4 h-4" aria-hidden="true" />
                </Button>
            </RecordCardFooter>
        </RecordCardShell>
    );
}));
MealCard.displayName = 'MealCard';

const MealRow = React.memo(React.forwardRef(({ meal, onEdit, onDelete, isAdmin, isSelected, onToggleSelect }, ref) => {
    const cfg = TYPE[meal.type] || TYPE.both;
    const { Icon } = cfg;
    const date = formatSmartDateTime(meal.date, meal.createdAt);
    const totalMeals = Number(meal.mealCount) || 0;
    const guestCount = Number(meal.guestCount) || 0;

    const handleCheckboxChange = useCallback(() => {
        onToggleSelect(meal._id);
    }, [onToggleSelect, meal._id]);

    return (
        <RecordRowShell
            ref={ref}
            selected={isSelected}
            leading={
                <Checkbox
                    checked={isSelected}
                    onChange={handleCheckboxChange}
                    aria-label={`Select meal on ${date.primary}`}
                    stopPropagation
                />
            }
            iconClassName={cfg.pill}
            icon={<Icon className="w-4 h-4" aria-hidden="true" />}
            body={
                <>
                    {isAdmin && meal.user && (
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                            <span className="inline-flex items-center gap-1 min-w-0">
                                <HiOutlineUser className="w-3 h-3 text-muted-foreground shrink-0" aria-hidden="true" />
                                <span className="text-xs font-semibold text-foreground truncate">{meal.user.name}</span>
                            </span>
                            {meal.user.email && (
                                <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                                    {meal.user.email}
                                </span>
                            )}
                        </div>
                    )}
                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                        <span className="inline-flex items-center gap-1">
                            <HiOutlineCalendarDays className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                            <span className="font-medium text-foreground">{date.primary}</span>
                            {date.secondary && (
                                <span className="text-muted-foreground hidden sm:inline">· {date.secondary}</span>
                            )}
                        </span>
                        <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                            <HiOutlineSquares2X2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                            <span className="font-bold text-foreground tabular-nums">{totalMeals}</span>
                            <span className="text-muted-foreground">{totalMeals !== 1 ? 'meals' : 'meal'}</span>
                        </span>
                        {guestCount > 0 && (
                            <>
                                <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-semibold text-warning-text tabular-nums">
                                    <HiOutlineUserGroup className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    +{guestCount}
                                </span>
                            </>
                        )}
                        {meal.remarks && (
                            <>
                                <span className="text-muted-foreground/40 hidden sm:inline" aria-hidden="true">·</span>
                                <span className="hidden sm:inline italic text-muted-foreground truncate max-w-[180px]">
                                    &ldquo;{meal.remarks}&rdquo;
                                </span>
                            </>
                        )}
                    </div>
                </>
            }
            trailingBadge={
                <span className={`hidden md:inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shrink-0 ${cfg.pill}`}>
                    <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                    {cfg.label}
                </span>
            }
            actions={
                <>
                    <Button
                        variant="ghost"
                        size="sm"
                        iconOnly
                        onClick={(e) => { e.stopPropagation(); onEdit(meal); }}
                        title="Edit meal"
                        aria-label="Edit meal"
                    >
                        <HiOutlinePencilSquare className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    <Button
                        variant="danger"
                        size="sm"
                        iconOnly
                        onClick={(e) => { e.stopPropagation(); onDelete(meal); }}
                        title="Delete meal"
                        aria-label="Delete meal"
                    >
                        <HiOutlineTrash className="w-4 h-4" aria-hidden="true" />
                    </Button>
                </>
            }
        />
    );
}));
MealRow.displayName = 'MealRow';

const SelectAllCheckbox = React.memo(({ checked, indeterminate, onChange, allSelected }) => (
    <SharedCheckbox
        size="sm"
        checked={checked}
        indeterminate={indeterminate}
        onChange={onChange}
        aria-label={allSelected ? 'Deselect all meals' : 'Select all meals'}
        label={allSelected ? 'Deselect All' : 'Select All'}
    />
));
SelectAllCheckbox.displayName = 'SelectAllCheckbox';

const MealList = ({
    meals = [],
    onEdit,
    onDelete,
    isAdmin = false,
    viewMode = 'grid',
    selectedIds = new Set(),
    onToggleSelect = () => {},
    onSelectAll = () => {},
    onBulkDeleteRequest = () => {},
}) => {
    const selectedCount = useMemo(
        () => meals.reduce((count, meal) => (selectedIds.has(meal._id) ? count + 1 : count), 0),
        [meals, selectedIds],
    );
    const allSelected = meals.length > 0 && selectedCount === meals.length;
    const someSelected = selectedCount > 0 && !allSelected;
    const hasSelection = selectedCount > 0;

    const handleSelectAllClick = useCallback(() => {
        onSelectAll(meals);
    }, [onSelectAll, meals]);

    if (meals.length === 0) {
        return (
            <RecordEmptyState
                icon={HiOutlineSparkles}
                title="No meals found"
                description="Adjust your filters or add a new meal entry."
            />
        );
    }

    const selectionBar = (
        <div
            className={`flex flex-wrap items-center justify-between gap-x-[var(--selection-bar-gap)] gap-y-[var(--space-2)] min-h-[var(--selection-bar-min-height)] px-[var(--selection-bar-padding-x)] py-[var(--space-2)] sm:py-[var(--selection-bar-padding-y)] rounded-[var(--selection-bar-radius)] border mb-[var(--space-3)] [box-shadow:var(--elevation-1)] transition-colors duration-[var(--duration-fast)] ${
                hasSelection
                    ? 'bg-tint border-primary/20'
                    : 'bg-[var(--bg-muted)] border-[var(--border-subtle)]'
            }`}
        >
            <div className="flex items-center gap-[var(--selection-bar-gap)] min-w-0">
                <SelectAllCheckbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={handleSelectAllClick}
                    allSelected={allSelected}
                />
                {hasSelection && (
                    <span className="text-xs font-medium leading-4 text-[var(--text-secondary)] whitespace-nowrap tabular-nums">
                        {selectedCount} / {meals.length} selected
                    </span>
                )}
            </div>
            {hasSelection && (
                <Button
                    variant="danger"
                    size="sm"
                    onClick={onBulkDeleteRequest}
                    className="w-full sm:w-auto justify-center shrink-0"
                >
                    <HiOutlineTrash className="w-3.5 h-3.5" aria-hidden="true" />
                    Delete Selected
                </Button>
            )}
        </div>
    );

    if (viewMode === 'list') {
        return (
            <div>
                {selectionBar}
                <div className="flex flex-col gap-2.5">
                    {meals.map((meal) => (
                        <MealRow
                            key={meal._id}
                            meal={meal}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            isAdmin={isAdmin}
                            isSelected={selectedIds.has(meal._id)}
                            onToggleSelect={onToggleSelect}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div>
            {selectionBar}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {meals.map((meal) => (
                    <MealCard
                        key={meal._id}
                        meal={meal}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        isAdmin={isAdmin}
                        isSelected={selectedIds.has(meal._id)}
                        onToggleSelect={onToggleSelect}
                    />
                ))}
            </div>
        </div>
    );
};

export default MealList;
