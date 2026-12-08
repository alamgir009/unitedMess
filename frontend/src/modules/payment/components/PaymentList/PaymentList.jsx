import React, { memo } from 'react';
import {
    HiOutlineCalendarDays,
    HiOutlineCurrencyRupee,
    HiOutlineReceiptRefund,
    HiOutlinePencilSquare,
    HiOutlineTrash,
    HiOutlineUser,
    HiOutlineCreditCard,
    HiOutlineDocumentText,
    HiOutlineShieldCheck,
    HiOutlineIdentification,
} from 'react-icons/hi2';
import { Button, StatusBadge } from '@/shared/components/ui';
import {
    RecordCardFooter,
    RecordCardHeader,
    RecordCardShell,
    RecordEmptyState,
    RecordMemberStrip,
    RecordRemarks,
    RecordRowShell,
} from '@/shared/components/ui/RecordCard/RecordCard';
import { isRefundPayment } from '@shared/utils/paymentAmount';
import { formatSignedRupees } from '@/core/utils/helpers/currency.helper';
import { formatSmartDateTime } from '@/core/utils/helpers/date.helper';

const TYPE = {
    mess_bill: { label: 'Mess Bill', cls: 'bg-info-bg text-info-text ring-1 ring-info-border' },
    gas_bill:  { label: 'Gas Bill',  cls: 'bg-warning-bg text-warning-text ring-1 ring-warning-border' },
    other:     { label: 'Other',     cls: 'bg-[var(--bg-muted)] text-muted-foreground ring-1 ring-[var(--border-subtle)]' },
};

const methodLabel = (m) => ({ cash: 'Cash', online: 'Online', razorpay: 'Razorpay', upi_manual: 'Manual UPI' }[m] || m);

const PaymentCard = memo(React.forwardRef(({ payment, onEdit, onDelete, onViewInvoice, onVerify, isAdmin, canEdit }, ref) => {
    const date   = formatSmartDateTime(payment.paymentDate, payment.createdAt);
    const typeC  = TYPE[payment.type] || TYPE.other;
    const rawAmount = Number(payment.amount ?? 0);
    const amount = Number.isFinite(rawAmount) ? rawAmount : 0;
    const isRefund = isRefundPayment(payment);
    const signedDisplay = formatSignedRupees(isRefund ? -Math.abs(amount) : amount);
    const isSettled = payment.status === 'completed' || payment.status === 'refunded';

    return (
        <RecordCardShell ref={ref}>
            <RecordCardHeader
                left={
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${typeC.cls}`}>
                        {typeC.label}
                    </span>
                }
                date={date}
            />

            <div className="flex items-center gap-2 px-4 mt-3 flex-wrap">
                <div
                    className={`inline-flex items-baseline px-2.5 py-1 rounded-[var(--radius-md)] ring-1 ${
                        isRefund
                            ? 'bg-refund-bg text-refund-text ring-refund-border'
                            : 'bg-tint text-tint-text ring-primary/20'
                    }`}
                >
                    <span className="text-lg font-bold tabular-nums leading-none">
                        {signedDisplay}
                    </span>
                </div>
                <StatusBadge status={payment.status} />
            </div>

            {isAdmin && <RecordMemberStrip user={payment.user} />}

            <div className="flex items-center gap-x-3 gap-y-1.5 px-4 mt-3 flex-wrap text-xs text-muted-foreground min-w-0">
                {payment.month && (
                    <span className="inline-flex items-center gap-1">
                        <HiOutlineCalendarDays className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                        <span className="text-foreground font-medium">{payment.month}</span>
                    </span>
                )}
                {payment.paymentMethod && (
                    <span className="inline-flex items-center gap-1">
                        <HiOutlineCreditCard className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                        <span className="text-foreground font-medium">{methodLabel(payment.paymentMethod)}</span>
                    </span>
                )}
                {payment.paymentMethod === 'upi_manual' && (payment.utr || payment.transactionId) && (
                    <span className="inline-flex items-center gap-1 min-w-0">
                        <HiOutlineIdentification className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                        <span className="font-mono font-medium text-foreground break-all">
                            {payment.utr || payment.transactionId}
                        </span>
                    </span>
                )}
            </div>

            <RecordRemarks remarks={payment.remarks} />

            <RecordCardFooter>
                {canEdit ? (
                    <>
                        {payment.paymentMethod === 'upi_manual' && payment.status === 'pending_verification' ? (
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => onVerify?.(payment)}
                                className="flex-1 min-w-[84px]"
                            >
                                <HiOutlineShieldCheck className="w-4 h-4" aria-hidden="true" />
                                Verify
                            </Button>
                        ) : (
                            <>
                                {payment.type === 'mess_bill' && (
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => onViewInvoice?.(payment)}
                                        className="shrink-0"
                                    >
                                        <HiOutlineDocumentText className="w-4 h-4" aria-hidden="true" />
                                        Invoice
                                    </Button>
                                )}
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => onEdit(payment)}
                                    className="flex-1 min-w-[76px]"
                                >
                                    <HiOutlinePencilSquare className="w-4 h-4" aria-hidden="true" />
                                    Edit
                                </Button>
                            </>
                        )}
                        <Button
                            variant="danger"
                            size="sm"
                            iconOnly
                            onClick={() => onDelete(payment)}
                            aria-label="Delete"
                        >
                            <HiOutlineTrash className="w-4 h-4" aria-hidden="true" />
                        </Button>
                    </>
                ) : (
                    <>
                        {payment.type === 'mess_bill' && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => onViewInvoice?.(payment)}
                                className="flex-1 min-w-[88px]"
                            >
                                <HiOutlineDocumentText className="w-4 h-4" aria-hidden="true" />
                                {isSettled ? 'Invoice' : 'View Bill'}
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(payment)}
                            className="flex-1 min-w-[76px]"
                        >
                            <HiOutlineReceiptRefund className="w-4 h-4" aria-hidden="true" />
                            View
                        </Button>
                    </>
                )}
            </RecordCardFooter>
        </RecordCardShell>
    );
}));
PaymentCard.displayName = 'PaymentCard';

const PaymentRow = memo(React.forwardRef(({ payment, onEdit, onDelete, onViewInvoice, onVerify, isAdmin, canEdit }, ref) => {
    const date   = formatSmartDateTime(payment.paymentDate, payment.createdAt);
    const typeC  = TYPE[payment.type] || TYPE.other;
    const rawAmount = Number(payment.amount ?? 0);
    const amount = Number.isFinite(rawAmount) ? rawAmount : 0;
    const isRefund = isRefundPayment(payment);
    const signedDisplay = formatSignedRupees(isRefund ? -Math.abs(amount) : amount);

    return (
        <RecordRowShell
            ref={ref}
            iconClassName={
                isRefund
                    ? 'bg-refund-bg text-refund-text ring-1 ring-refund-border'
                    : 'bg-tint text-tint-text ring-1 ring-primary/20'
            }
            icon={
                isRefund
                    ? <HiOutlineReceiptRefund className="w-4 h-4" aria-hidden="true" />
                    : <HiOutlineCurrencyRupee className="w-4 h-4" aria-hidden="true" />
            }
            body={
                <>
                    {isAdmin && payment.user && (
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                            <span className="inline-flex items-center gap-1 min-w-0">
                                <HiOutlineUser className="w-3 h-3 text-muted-foreground shrink-0" aria-hidden="true" />
                                <span className="text-xs font-semibold text-foreground truncate">{payment.user?.name}</span>
                            </span>
                            {payment.user?.email && (
                                <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                                    {payment.user.email}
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
                        <span className={`font-bold tabular-nums ${isRefund ? 'text-refund-text' : 'text-tint-text'}`}>
                            {signedDisplay}
                        </span>
                        <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${typeC.cls}`}>
                            {typeC.label}
                        </span>
                        {payment.paymentMethod && (
                            <>
                                <span className="text-muted-foreground/40 hidden sm:inline" aria-hidden="true">·</span>
                                <span className="hidden sm:inline text-muted-foreground font-medium">
                                    {methodLabel(payment.paymentMethod)}
                                </span>
                            </>
                        )}
                        {payment.paymentMethod === 'upi_manual' && (payment.utr || payment.transactionId) && (
                            <>
                                <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                                    <HiOutlineIdentification className="w-3 h-3 shrink-0" aria-hidden="true" />
                                    {payment.utr || payment.transactionId}
                                </span>
                            </>
                        )}
                    </div>
                </>
            }
            trailingBadge={<StatusBadge status={payment.status} className="max-md:hidden shrink-0" />}
            actions={
                <>
                    {canEdit && payment.paymentMethod === 'upi_manual' && payment.status === 'pending_verification' ? (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onVerify?.(payment)}
                            aria-label="Verify UPI payment"
                        >
                            <HiOutlineShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            Verify
                        </Button>
                    ) : (
                        <>
                            {payment.type === 'mess_bill' && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    iconOnly
                                    onClick={() => onViewInvoice?.(payment)}
                                    title="View Invoice"
                                    aria-label="View Invoice"
                                >
                                    <HiOutlineDocumentText className="w-4 h-4" aria-hidden="true" />
                                </Button>
                            )}
                            <Button
                                variant="ghost"
                                size="sm"
                                iconOnly
                                onClick={() => onEdit(payment)}
                                title={canEdit ? 'Edit payment' : 'View payment'}
                                aria-label={canEdit ? 'Edit' : 'View'}
                            >
                                <HiOutlinePencilSquare className="w-4 h-4" aria-hidden="true" />
                            </Button>
                        </>
                    )}
                    {canEdit && (
                        <Button
                            variant="danger"
                            size="sm"
                            iconOnly
                            onClick={() => onDelete(payment)}
                            title="Delete payment"
                            aria-label="Delete"
                        >
                            <HiOutlineTrash className="w-4 h-4" aria-hidden="true" />
                        </Button>
                    )}
                </>
            }
        />
    );
}));
PaymentRow.displayName = 'PaymentRow';

const PaymentList = ({
    payments = [],
    onEdit,
    onDelete,
    onViewInvoice,
    onVerify,
    isAdmin = false,
    viewMode = 'grid',
    hasActiveFilters = false,
}) => {
    if (payments.length === 0) {
        return (
            <RecordEmptyState
                icon={HiOutlineCurrencyRupee}
                title={hasActiveFilters ? 'No matching payment records' : 'No payment records found'}
                description={
                    hasActiveFilters
                        ? 'Try adjusting your search or filter criteria.'
                        : 'Record your first payment to get started.'
                }
            />
        );
    }

    if (viewMode === 'list') {
        return (
            <div className="flex flex-col gap-2.5">
                {payments.map((p) => (
                    <PaymentRow
                        key={p._id}
                        payment={p}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onViewInvoice={onViewInvoice}
                        onVerify={onVerify}
                        isAdmin={isAdmin}
                        canEdit={isAdmin}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {payments.map((p) => (
                <PaymentCard
                    key={p._id}
                    payment={p}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onViewInvoice={onViewInvoice}
                    onVerify={onVerify}
                    isAdmin={isAdmin}
                    canEdit={isAdmin}
                />
            ))}
        </div>
    );
};

export default PaymentList;
