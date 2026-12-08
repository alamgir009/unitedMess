import React, { useState, useMemo, useCallback } from 'react';
import { HiOutlineCurrencyRupee } from 'react-icons/hi2';
import { format } from 'date-fns';
import { formatSignedRupees } from '@/core/utils/helpers/currency.helper';
import { sumSettledPayments } from '@shared/utils/paymentAmount';
import {
    AdminMemberAccordion,
    RecordEmptyState,
    RecordGroupSkeleton,
} from '@/shared/components/ui/RecordCard/RecordCard';
import PaymentList from '../PaymentList/PaymentList';

const formatDateRange = (payments) => {
    if (!payments || payments.length === 0) return '';
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < payments.length; i++) {
        const dateVal = payments[i].paymentDate || payments[i].createdAt;
        if (!dateVal) continue;
        const t = new Date(dateVal).getTime();
        if (Number.isFinite(t)) {
            if (t < min) min = t;
            if (t > max) max = t;
        }
    }
    if (min === Infinity) return '';
    return `${format(new Date(min), 'MMM d')} – ${format(new Date(max), 'MMM d')}`;
};

const MemberRow = React.memo(({
    member, payments, isExpanded, onToggle,
    onEdit, onDelete, onViewInvoice, onVerify, isAdmin, viewMode,
}) => {
    const recordsCount = payments.length;
    const totalAmount = sumSettledPayments(payments);
    const dateRange = formatDateRange(payments);

    return (
        <AdminMemberAccordion
            member={member}
            isExpanded={isExpanded}
            onToggle={onToggle}
            ariaLabel={`Toggle ${member.name || 'member'} payments`}
            emptyIcon={HiOutlineCurrencyRupee}
            emptyText="No payment records for this period."
            hasItems={payments.length > 0}
            dateRange={dateRange}
            summary={
                <>
                    <span className="font-semibold text-foreground tabular-nums">{recordsCount}</span>
                    <span>{recordsCount === 1 ? 'record' : 'records'}</span>
                    <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5">
                        <span className={`font-semibold tabular-nums ${totalAmount < 0 ? 'text-refund-text' : 'text-foreground'}`}>
                            {formatSignedRupees(totalAmount)}
                        </span>
                        <span>settled</span>
                    </span>
                </>
            }
        >
            <PaymentList
                payments={payments}
                viewMode={viewMode}
                onEdit={onEdit}
                onDelete={onDelete}
                onViewInvoice={onViewInvoice}
                onVerify={onVerify}
                isAdmin={isAdmin}
            />
        </AdminMemberAccordion>
    );
});
MemberRow.displayName = 'MemberRow';

const AdminPaymentView = ({
    payments = [],
    isLoading = false,
    viewMode = 'grid',
    onEdit,
    onDelete,
    onViewInvoice,
    onVerify,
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
        for (let i = 0; i < payments.length; i++) {
            const p = payments[i];
            const user = p.user;
            if (!user || !user._id) continue;
            if (!map.has(user._id)) {
                map.set(user._id, { user, payments: [] });
            }
            map.get(user._id).payments.push(p);
        }
        return Array.from(map.values()).sort((a, b) =>
            (a.user?.name || '').localeCompare(b.user?.name || ''),
        );
    }, [payments]);

    if (isLoading && payments.length === 0) {
        return <RecordGroupSkeleton count={5} />;
    }

    if (grouped.length === 0) {
        return (
            <RecordEmptyState
                icon={HiOutlineCurrencyRupee}
                title="No payment records found"
                description="No members have payment records matching your filters."
            />
        );
    }

    return (
        <div className="space-y-2.5">
            {grouped.map(({ user, payments: memberPayments }) => (
                <MemberRow
                    key={user._id}
                    member={user}
                    payments={memberPayments}
                    isExpanded={expandedIds.has(user._id)}
                    onToggle={toggleMember}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onViewInvoice={onViewInvoice}
                    onVerify={onVerify}
                    isAdmin={isAdmin}
                    viewMode={viewMode}
                />
            ))}
        </div>
    );
};

export default AdminPaymentView;
