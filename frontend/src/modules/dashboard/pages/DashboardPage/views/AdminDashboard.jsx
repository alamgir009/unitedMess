import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  fetchAdminDashboardStats,
  fetchUserDashboardStats,
} from '../../../store/dashboard.slice';
import { fetchUsers, searchUsers } from '../../../../members/store/members.slice';
import MembersTable from '../../../components/MembersTable/MembersTable';
import PayableWidget from '../../../components/PayableWidget/PayableWidget';
import SendNotificationModal from '@/modules/notification/components/SendNotificationModal/SendNotificationModal';
import Button from '@/shared/components/ui/Button/Button';
import { buildMealRateFormula } from '@/core/utils/helpers/billing.helper';
import { resolveBillStatus } from '@shared/utils/paymentStatus';
import { cn } from '@/core/utils/helpers/string.helper';
import { prefetchAnalytics } from '@/modules/analytics/utils/preload';
import {
  Users,
  ShoppingBag,
  Coffee,
  TrendingUp,
  CalendarDays,
  Send,
  RefreshCw,
  CircleAlert,
  Ban,
  Clock,
  Utensils,
  Droplet,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { FiAlertCircle } from 'react-icons/fi';
import {
  DASH_FOCUS,
  DASH_PILL,
  DASH_SUB,
} from '../../../components/DashboardWidgets/dashboardConstants';
import {
  DiningVotePanel,
  MarketSchedulePanel,
  QuickAccessPanel,
  HowToGuidePanel,
} from '../../../components/DashboardWidgets/DashboardWidgets';
import { useDashboardOperations } from '../../../hooks/useDashboardOperations';

const VIEW_LINKS = [
  {
    to: '/admin/analytics',
    icon: TrendingUp,
    title: 'Market & Meal Analytics',
    sub: 'Member reports, monthly totals and daily trends',
  },
  {
    to: '/markets',
    icon: ShoppingBag,
    title: 'Market Schedule & Purchases',
    sub: 'Month chart, entries and history',
  },
  {
    to: '/events?view=markets',
    icon: CalendarDays,
    title: 'Duty Calendar',
    sub: 'Pick your market dates in Events',
  },
];

const GUIDE_ITEMS = [
  {
    id: 'vote',
    title: 'Dining Vote',
    body: "Choose Both, Day, Night or Off for today on the Meals page. Your preference stands until you change it, and today's meal entry is created automatically from your vote.",
    to: '/meals',
    linkLabel: 'Open Meals',
  },
  {
    id: 'payments',
    title: 'Payments',
    body: 'Check Total Due on this dashboard and tap Pay now to settle meal and gas bills. The Payments page supports UPI payments and shows invoices, refunds and payment history.',
    to: '/payments',
    linkLabel: 'Open Payments',
  },
  {
    id: 'markets',
    title: 'Markets',
    body: 'Log your daily market purchases and track spending on the Markets page. The entries you add feed into your bill for the current period.',
    to: '/markets',
    linkLabel: 'Open Markets',
  },
  {
    id: 'schedules',
    title: 'Market Schedules',
    body: "Pick up to 3 market duty dates for the month in the Events calendar's Markets tab, and see who is on duty in the Market Schedule on the Markets page.",
    to: '/events?view=markets',
    linkLabel: 'Open Duty Calendar',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    body: 'Find updates and alerts behind the bell in the header. The Notifications page lists everything and lets you manage push and email preferences.',
    to: '/notifications',
    linkLabel: 'Open Notifications',
  },
];

const ACTION_LINKS = {
  matrix: '#members-matrix',
  unresolved: '/unresolved-bills',
};

const ACTION_PILLS = [
  { key: 'pending', pill: DASH_PILL.warning, link: ACTION_LINKS.matrix, icon: Clock, label: 'pending approval', hint: 'Review and approve' },
  { key: 'inactive', pill: DASH_PILL.warning, link: ACTION_LINKS.matrix, icon: Ban, label: 'inactive members', hint: 'View inactive members' },
  { key: 'denied', pill: DASH_PILL.danger, link: ACTION_LINKS.matrix, icon: CircleAlert, label: 'denied members', hint: 'Review denied requests' },
  { key: 'unpaidMeal', pill: DASH_PILL.danger, link: ACTION_LINKS.unresolved, icon: Utensils, label: 'unpaid meal bills', hint: 'Open unresolved bills' },
  { key: 'unpaidGas', pill: DASH_PILL.danger, link: ACTION_LINKS.unresolved, icon: Droplet, label: 'unpaid gas bills', hint: 'Open unresolved bills' },
];

const KPI_TONES = {
  brand: 'bg-tint border border-tint-border text-tint-text',
  danger: 'bg-danger-bg border border-danger-border text-danger-text',
  success: 'bg-success-bg border border-success-border text-success-text',
  warning: 'bg-warning-bg border border-warning-border text-warning-text',
};

const KpiCard = memo(function KpiCard({ label, value, sub, icon: Icon, tone, loading }) {
  const valStr = String(value);
  return (
    <div className="dashboard-panel dashboard-kpi flex h-full min-w-0 flex-col justify-between p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className={cn('dashboard-kpi-label', DASH_SUB)}>{label}</p>
          <p
            className="dashboard-kpi-value tabular-nums text-foreground"
            data-length={
              valStr.length > 14 ? 'extended' : valStr.length > 10 ? 'long' : 'normal'
            }
            title={valStr}
          >
            {loading ? (
              <span
                className="inline-block h-8 w-24 rounded-[var(--radius-md)] bg-[var(--bg-muted)]"
                aria-label="Loading value"
              />
            ) : (
              value
            )}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            'shrink-0 flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)]',
            KPI_TONES[tone] ?? KPI_TONES.brand,
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        </span>
      </div>

      <p className={cn('mt-2 truncate text-caption leading-snug', DASH_SUB)} title={sub}>
        {sub ?? ''}
      </p>
    </div>
  );
});

const AdminDashboard = memo(function AdminDashboard() {
  const dispatch = useDispatch();
  const [showNotificationModal, setShowNotificationModal] = useState(false);

  const adminStats = useSelector((state) => state.dashboard.adminStats);
  const marketGrandTotal = useSelector((state) => state.dashboard.marketGrandTotal);
  const mealGrandTotal = useSelector((state) => state.dashboard.mealGrandTotal);
  const mealCharge = useSelector((state) => state.dashboard.mealCharge);
  const isDashboardLoading = useSelector((state) => state.dashboard.isAdminStatsLoading);
  const isDashboardError = useSelector((state) => state.dashboard.isAdminStatsError);

  const users = useSelector((state) => state.members.users);
  const isMembersLoading = useSelector((state) => state.members.isLoading);

  const {
    userMealPayable,
    userGasBillPayable,
    userStatsLoaded,
    lastFetchedAt,
    isMealPayableError,
    isGasBillPayableError,
    isUserStatsLoading,
  } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);
  const userPayablesLoading = isUserStatsLoading && !userStatsLoaded;

  useEffect(() => {
    dispatch(fetchAdminDashboardStats());
    dispatch(fetchUsers({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    const isFresh = userStatsLoaded && lastFetchedAt && Date.now() - lastFetchedAt < 60000;
    if (!isFresh) {
      dispatch(fetchUserDashboardStats());
    }
  }, [dispatch, userStatsLoaded, lastFetchedAt]);

  const { greetLabel, periodLabel, vote, schedule } = useDashboardOperations(user);

  const [openGuide, setOpenGuide] = useState('vote');
  const toggleGuide = useCallback((id) => {
    setOpenGuide((prev) => (prev === id ? null : id));
  }, []);

  const handleSearch = useCallback(
    (query) => {
      if (query.trim()) {
        dispatch(searchUsers({ search: query }));
      } else {
        dispatch(fetchUsers({ page: 1, limit: 100 }));
      }
    },
    [dispatch],
  );

  const handleRefresh = useCallback(() => {
    if (isDashboardLoading || isMembersLoading || isUserStatsLoading) return;
    dispatch(fetchAdminDashboardStats());
    dispatch(fetchUsers({ page: 1, limit: 100 }));
    dispatch(fetchUserDashboardStats());
    vote.onRetry();
    schedule.onRetry();
  }, [dispatch, isDashboardLoading, isMembersLoading, isUserStatsLoading, vote, schedule]);

  const handleRetryAdminStats = useCallback(() => {
    dispatch(fetchAdminDashboardStats());
    dispatch(fetchUsers({ page: 1, limit: 100 }));
  }, [dispatch]);

  const {
    pendingCount,
    deniedCount,
    inactiveCount,
    unpaidMealCount,
    unpaidGasCount,
    activeCount,
  } = useMemo(() => {
    let pending = 0;
    let denied = 0;
    let inactive = 0;
    let unpaidMeal = 0;
    let unpaidGas = 0;
    let active = 0;

    for (const u of users) {
      const status = u.userStatus;
      if (status === 'pending') pending++;
      else if (status === 'denied') denied++;
      else if (!u.isActive) inactive++;

      if (u.isActive) {
        active++;
        const s = resolveBillStatus({ status: u.payment, payableAmount: u.paybleAmountforMeal });
        if (s === 'pending' || s === 'failed') unpaidMeal++;
        const g = resolveBillStatus({ status: u.gasBill, payableAmount: u.gasBillCharge });
        if (g === 'pending' || g === 'failed') unpaidGas++;
      }
    }
    return {
      pendingCount: pending,
      deniedCount: denied,
      inactiveCount: inactive,
      unpaidMealCount: unpaidMeal,
      unpaidGasCount: unpaidGas,
      activeCount: active,
    };
  }, [users]);

  const alertCounts = useMemo(
    () => ({
      pending: pendingCount,
      inactive: inactiveCount,
      denied: deniedCount,
      unpaidMeal: unpaidMealCount,
      unpaidGas: unpaidGasCount,
    }),
    [pendingCount, inactiveCount, deniedCount, unpaidMealCount, unpaidGasCount],
  );

  const totalAlerts =
    alertCounts.pending +
    alertCounts.inactive +
    alertCounts.denied +
    alertCounts.unpaidMeal +
    alertCounts.unpaidGas;

  const hasAlerts = totalAlerts > 0;
  const allSettled = !hasAlerts && users.length > 0;

  const kpiData = useMemo(
    () => [
      {
        label: 'Active Members',
        value: adminStats?.activeUsers ?? activeCount ?? 0,
        sub: `${users.length} total listed`,
        icon: Users,
        tone: 'brand',
      },
      {
        label: 'Market Expenses',
        value: `₹${(marketGrandTotal?.grandTotal ?? 0).toLocaleString('en-IN')}`,
        sub: `All markets · ${periodLabel}`,
        icon: ShoppingBag,
        tone: 'danger',
      },
      {
        label: 'Total Meals',
        value: mealGrandTotal?.overallMeal ?? 0,
        sub:
          (mealGrandTotal?.overallGuestMeal ?? 0) > 0
            ? `${(mealGrandTotal?.overallMeal ?? 0) - (mealGrandTotal?.overallGuestMeal ?? 0)} regular + ${mealGrandTotal?.overallGuestMeal} guest`
            : 'Regular meals only',
        icon: Coffee,
        tone: 'success',
      },
      {
        label: 'Meal Rate',
        value: `₹${Number(mealCharge?.mealCharge ?? 0).toFixed(2)}`,
        sub: buildMealRateFormula(mealCharge),
        icon: TrendingUp,
        tone: 'warning',
      },
    ],
    [adminStats, marketGrandTotal, mealGrandTotal, mealCharge, users.length, activeCount, periodLabel],
  );

  const isBusy = isDashboardLoading || isMembersLoading || isUserStatsLoading;

  return (
    <div className="dashboard-admin-grid">
      {/* ── Row 1: Command Center Header ── */}
      <header className="dashboard-header flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-caption font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-hover)]" aria-hidden="true" />
            <span>Admin · {periodLabel}</span>
          </div>
          <h1 className="text-foreground">Command Center</h1>
          <p className={cn('text-sm', DASH_SUB)}>
            Global mess telemetry, daily dining operations, and member governance.
          </p>
        </div>

        <div className="dashboard-header-actions flex items-center gap-2 shrink-0">
          <Button
            variant="primary"
            size="md"
            onClick={() => setShowNotificationModal(true)}
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Send Broadcast</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={handleRefresh}
            disabled={isBusy}
            aria-busy={isBusy}
          >
            <RefreshCw
              className={cn('h-4 w-4 shrink-0', isBusy && 'animate-spin')}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        </div>
      </header>

      <p className="sr-only" role="status" aria-live="polite">
        {isBusy
          ? 'Refreshing command center'
          : hasAlerts
            ? `${totalAlerts} action item${totalAlerts === 1 ? '' : 's'} need attention`
            : allSettled
              ? 'All action items clear'
              : ''}
      </p>

      {/* ── Admin stats error ── */}
      {isDashboardError && !isDashboardLoading && (
        <div
          role="alert"
          className="rounded-[var(--radius-xl)] border border-danger-border bg-danger-bg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <FiAlertCircle size={16} className="text-danger-text shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">
              Couldn&apos;t load admin stats.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleRetryAdminStats} className="shrink-0">
            Retry
          </Button>
        </div>
      )}

      {/* ── Row 2: 4-Column Telemetry KPI Strip ── */}
      <div
        aria-busy={isDashboardLoading}
        className={cn(
          'motion-safe:transition-opacity motion-safe:duration-150',
          isDashboardLoading && !adminStats && 'opacity-65',
        )}
      >
        <div className="dashboard-kpis">
          {kpiData.map((kpi) => (
            <KpiCard key={kpi.label} {...kpi} loading={!adminStats && !isDashboardError} />
          ))}
        </div>
      </div>

      {/* ── Row 3: Operational Triage / Calm Settled Banner ── */}
      {hasAlerts && (
        <section
          aria-labelledby="action-items-heading"
          className="dashboard-panel p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={cn('shrink-0 flex h-7 w-7 items-center justify-center rounded-[var(--radius-md)]', DASH_PILL.warning)} aria-hidden="true">
                <CircleAlert size={14} />
              </span>
              <h2 id="action-items-heading" className="text-sm font-semibold tracking-tight text-foreground truncate">
                Action Items
              </h2>
            </div>
            <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-caption font-semibold tabular-nums', DASH_PILL.neutral)}>
              {totalAlerts} total
            </span>
          </div>

          <ul className="mt-3 grid grid-cols-1 min-[640px]:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2.5 min-w-0 list-none p-0 m-0">
            {ACTION_PILLS.map(({ key, pill, link, icon: Icon, label, hint }) => {
              const count = alertCounts[key];
              if (!count) return null;
              const isExternal = !link.startsWith('#');
              const inner = (
                <>
                  <span
                    aria-hidden="true"
                    className={cn('shrink-0 flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)]', pill)}
                  >
                    <Icon size={14} strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-xs font-semibold text-foreground">
                      {count} · {label}
                    </span>
                    <span className={cn('block truncate text-caption mt-0.5', DASH_SUB)}>
                      {hint}
                    </span>
                  </span>
                  <ArrowRight size={14} aria-hidden="true" className={cn('shrink-0', DASH_SUB)} />
                </>
              );
              const rowCls = cn(
                'flex w-full min-w-0 overflow-hidden items-center gap-2.5 px-3 min-h-[54px] rounded-[var(--radius-lg)]',
                'border border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)]',
                'motion-safe:transition-[background-color,border-color] motion-safe:duration-150',
                DASH_FOCUS,
              );
              return (
                <li key={key} className="min-w-0 p-0 m-0">
                  {isExternal ? (
                    <Link to={link} aria-label={`${count} ${label} — ${hint}`} className={rowCls}>
                      {inner}
                    </Link>
                  ) : (
                    <a href={link} aria-label={`${count} ${label} — ${hint}`} className={rowCls}>
                      {inner}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {allSettled && (
        <div className="dashboard-panel px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={cn('shrink-0 flex h-8 w-8 items-center justify-center rounded-full', DASH_PILL.success)} aria-hidden="true">
              <CheckCircle2 size={15} strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">All Systems Settled</h4>
              <p className={cn('text-caption', DASH_SUB)}>
                No pending approvals or unpaid dues across {activeCount} active members.
              </p>
            </div>
          </div>
          <span className={cn('shrink-0 self-start sm:self-center rounded-full px-2.5 py-0.5 text-caption font-semibold uppercase tracking-wider', DASH_PILL.success)}>
            Clear
          </span>
        </div>
      )}

      {/* ── Row 4: My Mess — Exact 4 + 4 + 4 Bento Workspace ── */}
      <section aria-labelledby="my-mess-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="my-mess-heading" className="text-foreground">
              My Mess
            </h2>
            <p className={cn('text-sm mt-0.5', DASH_SUB)}>
              {greetLabel}
              {user?.name ? `, ${user.name}` : ''} — your dues, vote, and duty schedule.
            </p>
          </div>
        </div>

        <div className="dashboard-personal-grid">
          <div className="dashboard-balance min-w-0">
            <PayableWidget
              mealPayable={userMealPayable?.payableAmount}
              gasBillPayable={userGasBillPayable?.payableAmount}
              mealPaymentStatus={userMealPayable?.paymentStatus ?? null}
              gasBillStatus={userGasBillPayable?.status ?? null}
              isLoading={userPayablesLoading}
              isLoaded={userStatsLoaded}
              isMealError={isMealPayableError}
              isGasError={isGasBillPayableError}
              onRetry={() => dispatch(fetchUserDashboardStats())}
            />
          </div>

          <DiningVotePanel {...vote} layout="list" className="h-full" />

          <MarketSchedulePanel {...schedule} className="h-full" />
        </div>
      </section>

      {/* ── Row 5: Quick Access (5 cols) + How to Use (7 cols) ── */}
      <div className="dashboard-utility-grid">
        <QuickAccessPanel
          links={VIEW_LINKS}
          footerTo="/markets"
          footerLabel="View all markets"
          onPrefetchAnalytics={prefetchAnalytics}
          className="h-full"
        />

        <HowToGuidePanel
          items={GUIDE_ITEMS}
          openGuide={openGuide}
          onToggleGuide={toggleGuide}
          columns={1}
          className="h-full"
        />
      </div>

      {/* ── Row 6: Members Matrix Directory ── */}
      <section id="members-matrix" aria-labelledby="members-matrix-heading" className="scroll-mt-24">
        <div className="dashboard-members-heading flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="members-matrix-heading" className="text-foreground">
            Members Matrix
          </h2>
          <p className={cn('text-sm tabular-nums', DASH_SUB)}>
            {users.length} listed · {activeCount} active
          </p>
        </div>

        <div className="dashboard-member-table content-visibility-auto">
          <MembersTable
            users={users}
            isLoading={isMembersLoading && users.length === 0}
            onSearch={handleSearch}
          />
        </div>
      </section>

      <SendNotificationModal
        isOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
      />
    </div>
  );
});

export default AdminDashboard;
