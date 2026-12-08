import React, { useState, useMemo, useCallback } from 'react';
import {
    HiOutlineShoppingBag,
    HiOutlineCurrencyRupee,
} from 'react-icons/hi2';
import { format } from 'date-fns';
import { fmt } from '@/core/utils/helpers/currency.helper';
import {
    AdminMemberAccordion,
    RecordEmptyState,
    RecordGroupSkeleton,
} from '@/shared/components/ui/RecordCard/RecordCard';
import MarketList from '../MarketList/MarketList';

const formatDateRange = (markets) => {
    if (!markets || markets.length === 0) return '';
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < markets.length; i++) {
        const t = new Date(markets[i].date).getTime();
        if (Number.isFinite(t)) {
            if (t < min) min = t;
            if (t > max) max = t;
        }
    }
    if (min === Infinity) return '';
    return `${format(new Date(min), 'MMM d')} – ${format(new Date(max), 'MMM d')}`;
};

const MemberRow = React.memo(({
    member, markets, isExpanded, onToggle,
    onEdit, onDelete, isAdmin, viewMode,
}) => {
    const recordsCount = markets.length;
    let totalPaise = 0;
    for (let i = 0; i < markets.length; i++) {
        const amt = Number(markets[i].amount);
        if (Number.isFinite(amt)) totalPaise += Math.round(amt * 100);
    }
    const totalAmount = totalPaise / 100;
    const dateRange = formatDateRange(markets);

    return (
        <AdminMemberAccordion
            member={member}
            isExpanded={isExpanded}
            onToggle={onToggle}
            ariaLabel={`Toggle ${member.name || 'member'} markets`}
            emptyIcon={HiOutlineShoppingBag}
            emptyText="No market records for this period."
            hasItems={markets.length > 0}
            dateRange={dateRange}
            summary={
                <>
                    <span className="font-semibold text-foreground tabular-nums">{recordsCount}</span>
                    <span>{recordsCount === 1 ? 'record' : 'records'}</span>
                    <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5">
                        <HiOutlineCurrencyRupee className="w-3.5 h-3.5 text-success-text shrink-0" aria-hidden="true" />
                        <span className="font-semibold text-foreground tabular-nums">{fmt(totalAmount)}</span>
                    </span>
                    <span>total</span>
                </>
            }
        >
            <MarketList
                markets={markets}
                viewMode={viewMode}
                onEdit={onEdit}
                onDelete={onDelete}
                isAdmin={isAdmin}
            />
        </AdminMemberAccordion>
    );
});
MemberRow.displayName = 'MemberRow';

const AdminMarketView = ({
    markets = [],
    isLoading = false,
    viewMode = 'grid',
    onEdit,
    onDelete,
    isAdmin = true,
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
        for (let i = 0; i < markets.length; i++) {
            const m = markets[i];
            const user = m.user;
            if (!user || !user._id) continue;
            if (!map.has(user._id)) {
                map.set(user._id, { user, markets: [] });
            }
            map.get(user._id).markets.push(m);
        }
        return Array.from(map.values()).sort((a, b) =>
            (a.user?.name || '').localeCompare(b.user?.name || ''),
        );
    }, [markets]);

    if (isLoading && markets.length === 0) {
        return <RecordGroupSkeleton count={5} />;
    }

    if (grouped.length === 0) {
        return (
            <RecordEmptyState
                icon={HiOutlineShoppingBag}
                title="No market entries found"
                description="No members have market records matching your filters."
            />
        );
    }

    return (
        <div className="space-y-2.5">
            {grouped.map(({ user, markets: memberMarkets }) => (
                <MemberRow
                    key={user._id}
                    member={user}
                    markets={memberMarkets}
                    isExpanded={expandedIds.has(user._id)}
                    onToggle={toggleMember}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isAdmin={isAdmin}
                    viewMode={viewMode}
                />
            ))}
        </div>
    );
};

export default AdminMarketView;
