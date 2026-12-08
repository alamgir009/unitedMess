import { CalendarClock } from 'lucide-react';

const BillingCycleAlert = () => {
    // Use IST (Asia/Kolkata) for the day-of-month check so the alert
    // appears and disappears on the correct calendar day regardless of
    // the user's local timezone.
    const nowIST = new Date(
        new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
    );
    const day = nowIST.getDate();

    if (day > 10) return null;

    return (
        <div
            role="status"
            className="mb-5 sm:mb-6 overflow-hidden rounded-[var(--radius-2xl)] border border-warning-border bg-warning-bg p-4 sm:p-5 [box-shadow:var(--elevation-1)]"
        >
            <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-warning-border bg-[var(--bg-elevated)] text-warning-text">
                    <CalendarClock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-semibold text-warning-text">
                        Upcoming Billing Cycle Transition
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-foreground">
                        Review and settle all market purchases, meals, and dues before the <strong>10th of this month</strong>. After the 10th, records finalize into historical invoices and the cycle resets.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BillingCycleAlert;
