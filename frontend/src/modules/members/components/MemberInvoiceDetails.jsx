import React, { useMemo } from 'react';
import {
    Flame, Droplets,
    Utensils, Users, Banknote, Fuel,
    CheckCircle2, Clock, XCircle, ArrowDownToLine, ReceiptIndianRupee, RotateCcw
} from 'lucide-react';
import { resolveBillStatus } from '@shared/utils/paymentStatus';

/* ─────────────────────────────────────────────
   Shared helpers
───────────────────────────────────────────── */
const fmt = (n) =>
    typeof n === 'number'
        ? n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
        : (n ?? 'N/A');

/* ─────────────────────────────────────────────
   InvoiceCard — large financial metric tile
───────────────────────────────────────────── */
const ICON_MAP = {
    amber: 'bg-warning-bg text-warning-text border-warning-border',
    blue: 'bg-tint text-tint-text border-tint-border',
    emerald: 'bg-success-bg text-success-text border-success-border',
    indigo: 'bg-tint text-tint-text border-tint-border',
};

const VALUE_COLOR_MAP = {
    amber: 'text-warning-text',
    blue: 'text-tint-text',
    emerald: 'text-success-text',
    indigo: 'text-tint-text',
};

const BAR_COLOR_MAP = {
    amber: 'bg-warning',
    blue: 'bg-primary',
    emerald: 'bg-success',
    indigo: 'bg-primary',
    'amber-500': 'bg-warning',
    'blue-500': 'bg-primary',
};

const InvoiceCard = React.memo(({ label, amount, accent = 'blue', subtext, icon: Icon }) => (
    <div
        className="group relative overflow-hidden flex flex-col p-5 md:p-6
                    bg-card
                    rounded-2xl border border-border
                    shadow-sm hover:shadow-md hover:border-border
                   transition-all duration-200"
    >
        {/* Header row */}
        <div className="flex items-start justify-between mb-5">
            <span className="text-[10.5px] font-bold text-muted-foreground uppercase tracking-[0.07em] leading-tight max-w-[9rem]">
                {label}
            </span>
            {Icon && (
                <div className={`shrink-0 p-2 rounded-xl border ${ICON_MAP[accent]}`}>
                    <Icon size={16} strokeWidth={2.5} />
                </div>
            )}
        </div>

        {/* Amount */}
        <span
            className={`text-2xl md:text-3xl font-bold tabular-nums ${VALUE_COLOR_MAP[accent] || 'text-foreground'}`}
        >
            {typeof amount === 'number' ? `₹\u202F${fmt(amount)}` : amount}
        </span>

        {subtext && (
            <span className="mt-1.5 text-[11px] font-medium text-muted-foreground leading-snug">
                {subtext}
            </span>
        )}

        {/* Hover accent bar */}
        <div
            className={`absolute bottom-0 left-0 h-[2px] w-full ${BAR_COLOR_MAP[accent] || 'bg-primary'}
                        opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
        />
    </div>
));
InvoiceCard.displayName = 'InvoiceCard';

/* ─────────────────────────────────────────────
   MiniMetric — compact breakdown row tile
───────────────────────────────────────────── */
const MiniMetric = React.memo(({ icon: Icon, label, value, subtext }) => (
    <div
        className="flex items-center justify-between gap-3
                   px-4 py-3.5 rounded-2xl
                   bg-card
                   border border-border
                   shadow-sm hover:border-primary/30
                   transition-colors duration-200"
    >
        {/* Left */}
        <div className="flex items-center gap-3 min-w-0">
            <div
                className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center
                           bg-muted
                           text-muted-foreground"
            >
                <Icon size={15} strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.07em] truncate">
                {label}
            </span>
        </div>

        {/* Right */}
        <div className="text-right shrink-0">
            <div className="text-[13.5px] md:text-[14px] font-black text-foreground leading-tight tabular-nums">
                {value}
            </div>
            {subtext && (
                <div className="text-[10.5px] font-medium text-muted-foreground mt-0.5">
                    {subtext}
                </div>
            )}
        </div>
    </div>
));
MiniMetric.displayName = 'MiniMetric';

/* ─────────────────────────────────────────────
   Section heading component
───────────────────────────────────────────── */
const SectionHeading = React.memo(({ color = 'blue-500', children }) => (
    <div className="flex items-center gap-3 mb-5">
        <div className={`w-1 h-5 rounded-full ${BAR_COLOR_MAP[color] || 'bg-primary'}`} />
        <h4 className="text-base font-bold text-foreground tracking-tight leading-none">
            {children}
        </h4>
    </div>
));
SectionHeading.displayName = 'SectionHeading';

/* ─────────────────────────────────────────────
   MemberInvoiceDetails — root component
───────────────────────────────────────────── */
const MemberInvoiceDetails = React.memo(({ user }) => {
    const hasLateFees = user?.lateFee > 0;
    const billBalance = user?.principalDue ?? (hasLateFees ? user.totalDue - user.lateFee : 0);
    const formattedMeals = useMemo(() => fmt((user?.totalMeal ?? 0) - (user?.guestMeal ?? 0)), [user?.totalMeal, user?.guestMeal]);
    const formattedGuest = useMemo(() => fmt(user?.guestMeal ?? 0), [user?.guestMeal]);
    const formattedCooking = useMemo(() => fmt(user?.cookingCharge ?? 0), [user?.cookingCharge]);
    const formattedGas = useMemo(() => fmt(user?.gasBillCharge ?? 0), [user?.gasBillCharge]);
    const formattedWater = useMemo(() => fmt(user?.waterBill ?? 0), [user?.waterBill]);
    const formattedPlatform = useMemo(() => fmt(user?.platformFee ?? 0), [user?.platformFee]);
    const formattedGuestRate = useMemo(() => fmt(user?.chargePerGuestMeal ?? 0), [user?.chargePerGuestMeal]);

    return (
        <div className="w-full animate-fade-in">

            <div className="flex flex-col gap-5">

                <div className="px-1">
                    <SectionHeading color="amber-500">Financial Statement</SectionHeading>
                </div>

                {/* ── Mini metrics grid ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    <MiniMetric
                        icon={Utensils}
                        label="Own Meals"
                        value={formattedMeals}
                        subtext="total count"
                    />
                    <MiniMetric
                        icon={Users}
                        label="Guest Meals"
                        value={formattedGuest}
                        subtext={`₹${formattedGuestRate} each`}
                    />
                    <MiniMetric
                        icon={Flame}
                        label="Cooking Charge"
                        value={`₹\u202F${formattedCooking}`}
                        subtext="monthly fixed"
                    />
                    <MiniMetric
                        icon={Fuel}
                        label="Gas Bill"
                        value={`₹\u202F${formattedGas}`}
                        subtext="per member share"
                    />
                    <MiniMetric
                        icon={Droplets}
                        label="Water Bill"
                        value={`₹\u202F${formattedWater}`}
                        subtext="per member share"
                    />
                    <MiniMetric
                        icon={ReceiptIndianRupee}
                        label="Platform Fee"
                        value={`₹\u202F${formattedPlatform}`}
                        subtext="fixed service fee"
                    />
                    {hasLateFees && (
                        <MiniMetric icon={Clock} label="Late Fee" value={`₹${fmt(user.lateFee)}`} />
                    )}
                </div>

                {/* ── Grand total cards ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InvoiceCard
                        icon={Banknote}
                        label={hasLateFees ? 'Payable Amount' : 'Payable Meal Amount'}
                        amount={hasLateFees ? user.totalDue : (user?.paybleAmountforMeal ?? 0)}
                        accent="amber"
                        subtext={hasLateFees
                            ? `₹${fmt(billBalance)} bill balance + ₹${fmt(user.lateFee)} late fee`
                            : 'Based on meal count × monthly rate'}
                    />
                    <InvoiceCard
                        icon={ReceiptIndianRupee}
                        label="Total Market Amount"
                        amount={user?.totalMarketAmount ?? 0}
                        accent="blue"
                        subtext="Combined market purchases & contributions"
                    />
                </div>

                {/* ── Net position summary bar ── */}
                {!hasLateFees && <PaymentStatusBanner user={user} />}

            </div>
        </div>
    );
});
MemberInvoiceDetails.displayName = 'MemberInvoiceDetails';

/* ─────────────────────────────────────────────
   PaymentStatusBanner — fintech-grade payable summary
     Driven by payment status first, then amount.
     Overpayments / negative balances → credit.
───────────────────────────────────────────── */
const PAYMENT_CONFIG = {
    paid: {
        container: 'bg-success-bg border-success-border',
        text:      'text-success-text',
        badge:     'bg-success-bg text-success-text border-success-border',
        iconBox:   'bg-surface border-success-border text-success-text',
        icon:      CheckCircle2,
        label:     'Paid',
        message:   (a) => `Payment of ₹\u202F${a} completed successfully`,
    },
    due: {
        container: 'bg-warning-bg border-warning-border',
        text:      'text-warning-text',
        badge:     'bg-warning-bg text-warning-text border-warning-border',
        iconBox:   'bg-surface border-warning-border text-warning-text',
        icon:      Clock,
        label:     'Due',
        message:   (a) => `You have to pay ₹\u202F${a}`,
    },
    failed: {
        container: 'bg-danger-bg border-danger-border',
        text:      'text-danger-text',
        badge:     'bg-danger-bg text-danger-text border-danger-border',
        iconBox:   'bg-surface border-danger-border text-danger-text',
        icon:      XCircle,
        label:     'Failed',
        message:   (a) => `Payment failed — ₹\u202F${a} is due immediately`,
    },
    settled: {
        container: 'bg-muted border-border',
        text:      'text-[var(--text-secondary)]',
        badge:     'bg-muted text-[var(--text-secondary)] border-border',
        iconBox:   'bg-surface border-border text-muted-foreground',
        icon:      CheckCircle2,
        label:     'Settled',
        message:   () => 'Already settled — no balance outstanding',
    },
    credit: {
        container: 'bg-success-bg border-success-border',
        text:      'text-success-text',
        badge:     'bg-success-bg text-success-text border-success-border',
        iconBox:   'bg-surface border-success-border text-success-text',
        icon:      ArrowDownToLine,
        label:     'Credit',
        message:   (a) => `You will get a refund of ₹\u202F${a}`,
    },
    refunded: {
        container: 'bg-refund-bg border-refund-border',
        text:      'text-refund-text',
        badge:     'bg-refund-bg text-refund-text border-refund-border',
        iconBox:   'bg-surface border-refund-border text-refund-text',
        icon:      RotateCcw,
        label:     'Refunded',
        message:   (a) => `Refund of ₹\u202F${a} received — settled`,
    },
};

const PaymentStatusBanner = React.memo(({ user }) => {
    const payable      = user?.paybleAmountforMeal ?? 0;
    const absPayable   = useMemo(() => Math.abs(payable), [payable]);
    const fmtPayable   = useMemo(() => fmt(absPayable), [absPayable]);
    // Settlement ('refunded') beats balance — checked BEFORE payable < 0 so
    // a returned refund never renders as "You will get a refund…".
    const billStatus   = resolveBillStatus({ status: user?.payment, payableAmount: payable });

    /* ── Resolve state ── */
    let state;
    if (billStatus === 'refunded') {
        state = 'refunded';
    } else if (billStatus === 'refund' || payable < 0) {
        state = 'credit';
    } else if (['success', 'paid', 'approved'].includes(billStatus)) {
        state = 'paid';
    } else if (['failed', 'denied'].includes(billStatus)) {
        state = 'failed';
    } else if (payable === 0) {
        state = 'settled';
    } else {
        state = 'due';
    }

    const cfg = PAYMENT_CONFIG[state];
    const Icon = cfg.icon;

    return (
        <div
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 rounded-2xl border transition-colors duration-300 ${cfg.container}`}
            role="status"
            aria-label={`Payment status: ${cfg.label}`}
        >
            {/* ── Left: Icon + message ── */}
            <div className="flex items-center gap-3.5 min-w-0">
                <div
                    className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center
                                shadow-sm border ${cfg.iconBox}`}
                >
                    <Icon size={18} strokeWidth={2.5} className={cfg.text} />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-muted-foreground">
                        Payable Amount
                    </span>
                    <span className={`text-[15px] md:text-[17px] font-black tabular-nums leading-tight ${cfg.text}`}>
                        {cfg.message(fmtPayable)}
                    </span>
                </div>
            </div>

            {/* ── Right: Pill badge ── */}
            <span
                className={`self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full
                            text-[11px] font-black uppercase tracking-[0.08em] border shadow-sm ${cfg.badge}`}
            >
                <Icon size={13} strokeWidth={3} />
                {cfg.label}
            </span>
        </div>
    );
});
PaymentStatusBanner.displayName = 'PaymentStatusBanner';

export default MemberInvoiceDetails;
