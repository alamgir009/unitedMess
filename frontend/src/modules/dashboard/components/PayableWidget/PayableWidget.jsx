import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  CheckCircle2,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import { FiAlertCircle } from 'react-icons/fi';
import Button from '@/shared/components/ui/Button/Button';
import { cn } from '@/core/utils/helpers/string.helper';
import {
  isSettledBill,
  isRefundDueBill,
  isRefundedBill,
} from '@shared/utils/paymentStatus';
import { DashboardSectionHead } from '../DashboardWidgets/DashboardWidgets';
import { DASH_PILL, DASH_SUB } from '../DashboardWidgets/dashboardConstants';

const BillRow = memo(function BillRow({ name, amount, paid, refund, refundNote, dotCls }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2">
      <span className="flex min-w-0 items-center gap-2">
        <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', dotCls)} />
        <span className="text-xs font-semibold text-foreground">{name}</span>
        {refundNote && (
          <span className={cn('truncate text-caption', DASH_SUB)}>{refundNote}</span>
        )}
      </span>
      <span
        className={cn(
          'shrink-0 text-sm font-bold tabular-nums',
          refund
            ? 'text-refund-text'
            : paid
              ? 'text-success-text'
              : 'text-foreground',
        )}
      >
        {amount}
      </span>
    </div>
  );
});

const PayableWidget = memo(function PayableWidget({
  mealPayable,
  gasBillPayable,
  mealPaymentStatus,
  gasBillStatus,
  isLoading,
  onRetry,
  isLoaded,
  isMealError,
  isGasError,
  className,
}) {
  const navigate = useNavigate();

  const mealPaid =
    isSettledBill(mealPaymentStatus) ||
    isRefundDueBill(mealPaymentStatus) ||
    (isLoaded && !isMealError && Number(mealPayable) === 0);

  const gasPaid =
    isSettledBill(gasBillStatus) ||
    isRefundDueBill(gasBillStatus) ||
    (isLoaded && !isGasError && Number(gasBillPayable) === 0);

  const mealRefund = isRefundDueBill(mealPaymentStatus) || isRefundedBill(mealPaymentStatus);
  const gasRefund = isRefundDueBill(gasBillStatus) || isRefundedBill(gasBillStatus);
  const hasPendingRefund = isRefundDueBill(mealPaymentStatus) || isRefundDueBill(gasBillStatus);
  const hasSettledRefund = isRefundedBill(mealPaymentStatus) || isRefundedBill(gasBillStatus);

  const safeMeal = Number(mealPayable) || 0;
  const safeGas = Number(gasBillPayable) || 0;
  const totalOutstanding = (!mealPaid ? safeMeal : 0) + (!gasPaid ? safeGas : 0);
  const totalRefund = Math.abs((mealRefund ? safeMeal : 0) + (gasRefund ? safeGas : 0));

  const periodLabel = useMemo(() => {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    return now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }, []);

  const hasRefund = mealRefund || gasRefund;
  const hasOutstanding = totalOutstanding > 0;
  const allCleared = !hasPendingRefund && !hasOutstanding && mealPaid && gasPaid;
  const isReady = isLoaded && !isMealError && !isGasError;

  const heroLabel = hasRefund ? 'Total Refund' : hasOutstanding ? 'Total Due' : 'This Period';
  const heroAmount = isLoading
    ? null
    : hasRefund
      ? `₹${totalRefund.toLocaleString('en-IN')}`
      : hasOutstanding
        ? `₹${totalOutstanding.toLocaleString('en-IN')}`
        : '₹0';

  const heroCls = hasRefund
    ? 'text-refund-text'
    : hasOutstanding
      ? 'text-foreground'
      : 'text-success-text';

  return (
    <section
      aria-labelledby="total-due-heading"
      className={cn('dashboard-panel flex flex-col p-4 sm:p-5 h-full', className)}
    >
      <DashboardSectionHead
        id="total-due-heading"
        icon={Wallet}
        tone="blue"
        title="Total Due"
        sub="Your meal and gas balance"
        right={
          <span className={cn('rounded-full px-2.5 py-0.5 text-caption font-semibold tabular-nums', DASH_PILL.neutral)}>
            {periodLabel}
          </span>
        }
      />

      {isReady && (
        <div className="mt-4 flex flex-col gap-3 flex-1">
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className={cn('text-caption font-semibold uppercase tracking-wider', DASH_SUB)}>
                {heroLabel}
              </p>
              {hasOutstanding && (
                <span className={cn('rounded-full px-2 py-0.5 text-caption font-semibold', DASH_PILL.warning)}>
                  Due
                </span>
              )}
              {hasSettledRefund && !hasOutstanding && (
                <span className={cn('rounded-full px-2 py-0.5 text-caption font-semibold', DASH_PILL.refund)}>
                  Refunded
                </span>
              )}
              {!hasRefund && !hasOutstanding && (
                <span className={cn('rounded-full px-2 py-0.5 text-caption font-semibold', DASH_PILL.success)}>
                  All clear
                </span>
              )}
            </div>

            {isLoading ? (
              <span className="mt-2 inline-block h-8 w-28 rounded-[var(--radius-md)] bg-[var(--bg-muted)]" aria-hidden="true" />
            ) : (
              <p className={cn('dashboard-balance-amount mt-1 tabular-nums', heroCls)}>
                {heroAmount}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <BillRow
              name="Meal"
              amount={
                mealRefund && safeMeal < 0
                  ? `₹${Math.abs(safeMeal).toLocaleString('en-IN')}`
                  : mealPaid
                    ? 'Settled'
                    : `₹${safeMeal.toLocaleString('en-IN')}`
              }
              paid={mealPaid}
              refund={mealRefund && safeMeal < 0}
              refundNote={
                mealRefund
                  ? isRefundedBill(mealPaymentStatus)
                    ? 'Refunded'
                    : 'Refund pending'
                  : null
              }
              dotCls={mealRefund ? 'bg-refund-text' : mealPaid ? 'bg-success-text' : 'bg-warning-text'}
            />
            <BillRow
              name="Gas"
              amount={
                gasRefund && safeGas < 0
                  ? `₹${Math.abs(safeGas).toLocaleString('en-IN')}`
                  : gasPaid
                    ? 'Settled'
                    : `₹${safeGas.toLocaleString('en-IN')}`
              }
              paid={gasPaid}
              refund={gasRefund && safeGas < 0}
              refundNote={
                gasRefund
                  ? isRefundedBill(gasBillStatus)
                    ? 'Refunded'
                    : 'Refund pending'
                  : null
              }
              dotCls={gasRefund ? 'bg-refund-text' : gasPaid ? 'bg-success-text' : 'bg-warning-text'}
            />
          </div>
        </div>
      )}

      {isLoading && !isLoaded && (
        <div className="mt-4 space-y-2.5 flex-1" aria-hidden="true">
          <div className="h-[74px] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
          <div className="h-10 rounded-[var(--radius-md)] bg-[var(--bg-surface)]" />
          <div className="h-10 rounded-[var(--radius-md)] bg-[var(--bg-surface)]" />
        </div>
      )}

      {(isMealError || isGasError) && isLoaded && (
        <div className="mt-4 grid gap-2" role="alert">
          {isMealError && (
            <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-danger-border bg-danger-bg px-3 py-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-danger-text">
                <FiAlertCircle size={13} aria-hidden="true" />
                <span>Meal failed to load</span>
              </span>
              <button
                type="button"
                onClick={onRetry}
                className="text-xs font-bold text-danger-text underline underline-offset-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
              >
                Retry
              </button>
            </div>
          )}
          {isGasError && (
            <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-danger-border bg-danger-bg px-3 py-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-danger-text">
                <FiAlertCircle size={13} aria-hidden="true" />
                <span>Gas failed to load</span>
              </span>
              <button
                type="button"
                onClick={onRetry}
                className="text-xs font-bold text-danger-text underline underline-offset-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}

      {isReady && (
        <div className="mt-auto pt-4">
          {hasPendingRefund && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => navigate('/payments')}
              className="dashboard-action flex items-center justify-between font-semibold text-refund-text"
            >
              <span>View refund details</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          )}
          {allCleared && (
            <div className="flex h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-success-border bg-success-bg px-3.5 text-xs sm:text-sm font-semibold text-success-text">
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>All bills cleared for this period</span>
            </div>
          )}
          {!hasPendingRefund && hasOutstanding && (
            <Button
              type="button"
              variant="primary"
              size="md"
              fullWidth
              onClick={() => navigate('/payments')}
              className="dashboard-action flex items-center justify-between font-semibold"
            >
              <span className="flex items-center gap-2">
                <CreditCard size={15} aria-hidden="true" />
                <span>Pay now</span>
              </span>
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </section>
  );
});

export default PayableWidget;
