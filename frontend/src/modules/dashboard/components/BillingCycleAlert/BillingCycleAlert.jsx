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
        <div className="mb-6 overflow-hidden rounded-[var(--radius-surface)] border border-warning-border bg-warning-bg p-4 shadow-sm animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-warning-border bg-surface text-warning-text">
                    <CalendarClock className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="flex-1">
                    <h3 className="text-base font-semibold text-warning-text mb-1">
                        Action Required: Upcoming Billing Cycle Transition
                    </h3>
                    <div className="text-sm text-foreground leading-relaxed font-medium">
                        <p>
                            Please review and settle all your market purchases, meals, and outstanding dues before the <strong>10th of this month</strong>. 
                            After the 10th, previous data will be finalized into your historical invoices and the dashboard will reset for the new cycle.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BillingCycleAlert;
