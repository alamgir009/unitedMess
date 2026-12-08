import React, { useMemo } from 'react';
import {
    HiOutlineShoppingBag,
    HiOutlineCurrencyRupee,
    HiOutlineUserGroup,
    HiOutlineCalculator,
} from 'react-icons/hi2';
import StatPill from '@/shared/components/ui/StatPill/StatPill';
import { fmt } from '@/core/utils/helpers/currency.helper';
import { cn } from '@/core/utils/helpers/string.helper';

const COLORS = {
    primary: 'bg-tint text-tint-text border border-primary/20',
    info: 'bg-info-bg text-info-text border border-info-border',
    success: 'bg-success-bg text-success-text border border-success-border',
    neutral: 'bg-muted text-muted-foreground border border-border',
};

const MarketStatsBar = React.memo(({
    totalRecords = 0,
    totalAmount = 0,
    uniqueUsers = 0,
    isAdmin = false,
    totalCount = 0,
}) => {
    const pills = useMemo(() => {
        const count = Number(totalRecords) || 0;
        const safePaise = Math.round((Number(totalAmount) || 0) * 100);
        const safeTotal = Number.isFinite(safePaise) ? safePaise / 100 : 0;
        const avgEntry = count > 0 ? Math.round(safePaise / count) / 100 : 0;
        const overallCount = Number(totalCount) || count;
        const isPaginated = overallCount > count;

        const items = [
            {
                icon: HiOutlineShoppingBag,
                label: 'Total Records',
                sublabel: isPaginated ? `${count} on this page` : undefined,
                value: overallCount.toLocaleString('en-IN'),
                color: COLORS.neutral,
            },
            {
                icon: HiOutlineCurrencyRupee,
                label: 'Total Spent',
                sublabel: isPaginated ? 'This page only' : undefined,
                value: `\u20B9${fmt(safeTotal)}`,
                color: COLORS.info,
            },
        ];

        if (count > 0) {
            items.push({
                icon: HiOutlineCalculator,
                label: 'Avg / Market',
                sublabel: isPaginated ? 'This page only' : undefined,
                value: `\u20B9${fmt(avgEntry)}`,
                color: COLORS.success,
            });
        }

        if (isAdmin) {
            items.push({
                icon: HiOutlineUserGroup,
                label: 'Members',
                sublabel: isPaginated ? 'This page only' : undefined,
                value: (Number(uniqueUsers) || 0).toLocaleString('en-IN'),
                color: COLORS.primary,
            });
        }

        return items;
    }, [totalRecords, totalAmount, uniqueUsers, isAdmin, totalCount]);

    const gridLayoutClass = cn(
        'grid gap-3 sm:gap-4 items-stretch',
        pills.length === 2 && 'grid-cols-2 max-w-2xl',
        pills.length === 3 && 'grid-cols-2 md:grid-cols-3',
        pills.length >= 4 && 'grid-cols-2 lg:grid-cols-4',
    );

    return (
        <div
            role="status"
            aria-label="Market statistics"
            className={gridLayoutClass}
        >
            {pills.map((p, idx) => {
                const isLastAndOdd = pills.length === 3 && idx === 2;
                return (
                    <div
                        key={p.label}
                        className={isLastAndOdd ? 'col-span-2 md:col-span-1' : 'col-span-1'}
                    >
                        <StatPill {...p} />
                    </div>
                );
            })}
        </div>
    );
});

MarketStatsBar.displayName = 'MarketStatsBar';

export default MarketStatsBar;
