import React, { useMemo } from 'react';
import { ReceiptText } from 'lucide-react';
import { HiOutlineUserGroup } from 'react-icons/hi2';
import { IoFastFoodOutline } from 'react-icons/io5';
import StatPill from '@/shared/components/ui/StatPill/StatPill';
import { cn } from '@/core/utils/helpers/string.helper';

const COLORS = {
    primary: 'bg-tint text-tint-text border border-primary/20',
    success: 'bg-success-bg text-success-text border border-success-border',
    warning: 'bg-warning-bg text-warning-text border border-warning-border',
    neutral: 'bg-muted text-muted-foreground border border-border',
};

const MealStatsBar = React.memo(({ meals = [], isAdmin, totalCount = 0 }) => {
    const stats = useMemo(() => {
        let totalMeals = 0;
        let guestMeals = 0;
        const userIds = new Set();

        for (let i = 0; i < meals.length; i++) {
            const m = meals[i];
            const count = Number(m?.mealCount);
            const guest = Number(m?.guestCount);
            if (Number.isFinite(count) && count > 0) totalMeals += count;
            if (Number.isFinite(guest) && guest > 0) guestMeals += guest;
            if (isAdmin) {
                const uid = typeof m.user === 'object' ? m.user?._id : m.user;
                if (uid) userIds.add(uid);
            }
        }

        const ownMeals = Math.max(0, totalMeals - guestMeals);
        const isPaginated = totalCount > meals.length;

        const items = [
            {
                icon: ReceiptText,
                label: 'Total Records',
                sublabel: isPaginated ? `${meals.length} on this page` : undefined,
                value: (totalCount || meals.length).toLocaleString('en-IN'),
                color: COLORS.neutral,
            },
            {
                icon: IoFastFoodOutline,
                label: 'Total Meals',
                sublabel: guestMeals > 0
                    ? `${ownMeals.toLocaleString('en-IN')} own + ${guestMeals.toLocaleString('en-IN')} guest`
                    : isPaginated ? 'This page only' : undefined,
                value: totalMeals.toLocaleString('en-IN'),
                color: COLORS.success,
            },
        ];

        if (guestMeals > 0) {
            items.push({
                icon: HiOutlineUserGroup,
                label: 'Guest Meals',
                sublabel: 'Included in total',
                value: guestMeals.toLocaleString('en-IN'),
                color: COLORS.warning,
            });
        }

        if (isAdmin) {
            items.push({
                icon: HiOutlineUserGroup,
                label: 'Members',
                sublabel: isPaginated ? 'This page only' : undefined,
                value: userIds.size.toLocaleString('en-IN'),
                color: COLORS.primary,
            });
        }

        return items;
    }, [meals, isAdmin, totalCount]);

    const gridLayoutClass = cn(
        'grid gap-3 sm:gap-4 items-stretch',
        stats.length === 2 && 'grid-cols-2 max-w-2xl',
        stats.length === 3 && 'grid-cols-2 md:grid-cols-3',
        stats.length >= 4 && 'grid-cols-2 lg:grid-cols-4',
    );

    return (
        <div
            role="status"
            aria-label="Meal statistics"
            className={gridLayoutClass}
        >
            {stats.map((s, idx) => {
                const isLastAndOdd = stats.length === 3 && idx === 2;
                return (
                    <div
                        key={s.label}
                        className={isLastAndOdd ? 'col-span-2 md:col-span-1' : 'col-span-1'}
                    >
                        <StatPill {...s} />
                    </div>
                );
            })}
        </div>
    );
});

MealStatsBar.displayName = 'MealStatsBar';

export default MealStatsBar;
