import React, { useState, useMemo, useCallback } from 'react';
import { HiOutlineSparkles } from 'react-icons/hi2';
import { format } from 'date-fns';
import {
    AdminMemberAccordion,
    RecordEmptyState,
    RecordGroupSkeleton,
} from '@/shared/components/ui/RecordCard/RecordCard';
import MealList from '../MealList/MealList';

const formatDateRange = (meals) => {
    if (!meals || meals.length === 0) return '';
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < meals.length; i++) {
        const t = new Date(meals[i].date).getTime();
        if (Number.isFinite(t)) {
            if (t < min) min = t;
            if (t > max) max = t;
        }
    }
    if (min === Infinity) return '';
    return `${format(new Date(min), 'MMM d')} – ${format(new Date(max), 'MMM d')}`;
};

const MemberRow = React.memo(({
    member, meals, isExpanded, onToggle,
    onEdit, onDelete, isAdmin, selectedIds, onToggleSelect, onSelectAll, viewMode,
    onBulkDeleteRequest,
}) => {
    const recordsCount = meals.length;
    let totalMealCount = 0;
    let totalGuestCount = 0;
    for (let i = 0; i < meals.length; i++) {
        const count = Number(meals[i].mealCount);
        const guest = Number(meals[i].guestCount);
        if (Number.isFinite(count) && count > 0) totalMealCount += count;
        if (Number.isFinite(guest) && guest > 0) totalGuestCount += guest;
    }
    const dateRange = formatDateRange(meals);

    return (
        <AdminMemberAccordion
            member={member}
            isExpanded={isExpanded}
            onToggle={onToggle}
            ariaLabel={`Toggle ${member.name || 'member'} meals`}
            emptyIcon={HiOutlineSparkles}
            emptyText="No meal records for this period."
            hasItems={meals.length > 0}
            dateRange={dateRange}
            summary={
                <>
                    <span className="font-semibold text-foreground tabular-nums">{recordsCount}</span>
                    <span>{recordsCount === 1 ? 'record' : 'records'}</span>
                    <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                    <span className="font-semibold text-foreground tabular-nums">{totalMealCount}</span>
                    <span>{totalMealCount === 1 ? 'meal' : 'meals'}</span>
                    {totalGuestCount > 0 && (
                        <>
                            <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                            <span className="text-warning-text font-medium tabular-nums">
                                {totalGuestCount} guest incl.
                            </span>
                        </>
                    )}
                </>
            }
        >
            <MealList
                meals={meals}
                viewMode={viewMode}
                onEdit={onEdit}
                onDelete={onDelete}
                isAdmin={isAdmin}
                selectedIds={selectedIds}
                onToggleSelect={onToggleSelect}
                onSelectAll={onSelectAll}
                onBulkDeleteRequest={onBulkDeleteRequest}
            />
        </AdminMemberAccordion>
    );
});
MemberRow.displayName = 'MemberRow';

const AdminMealView = ({
    meals = [],
    isLoading = false,
    viewMode = 'grid',
    onEdit,
    onDelete,
    isAdmin = true,
    selectedIds = new Set(),
    onToggleSelect = () => {},
    onSelectAll = () => {},
    onBulkDeleteRequest = () => {},
}) => {
    const [expandedIds, setExpandedIds] = useState(() => new Set());

    const toggleMember = useCallback((userId) => {
        setExpandedIds((prev) => {
            const next = new Set(prev);
            if (next.has(userId)) next.delete(userId);
            else next.add(userId);
            return next;
        });
    }, []);

    const grouped = useMemo(() => {
        const map = new Map();
        for (let i = 0; i < meals.length; i++) {
            const meal = meals[i];
            const user = meal.user;
            if (!user || !user._id) continue;
            if (!map.has(user._id)) {
                map.set(user._id, { user, meals: [] });
            }
            map.get(user._id).meals.push(meal);
        }
        return Array.from(map.values()).sort((a, b) =>
            (a.user?.name || '').localeCompare(b.user?.name || ''),
        );
    }, [meals]);

    if (isLoading && meals.length === 0) {
        return <RecordGroupSkeleton count={5} />;
    }

    if (grouped.length === 0) {
        return (
            <RecordEmptyState
                icon={HiOutlineSparkles}
                title="No meals found"
                description="No members have meal records matching your filters."
            />
        );
    }

    return (
        <div className="space-y-2.5">
            {grouped.map(({ user, meals: memberMeals }) => (
                <MemberRow
                    key={user._id}
                    member={user}
                    meals={memberMeals}
                    isExpanded={expandedIds.has(user._id)}
                    onToggle={toggleMember}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isAdmin={isAdmin}
                    selectedIds={selectedIds}
                    onToggleSelect={onToggleSelect}
                    onSelectAll={onSelectAll}
                    onBulkDeleteRequest={onBulkDeleteRequest}
                    viewMode={viewMode}
                />
            ))}
        </div>
    );
};

export default AdminMealView;
