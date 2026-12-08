import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserDashboardStats } from '../../../store/dashboard.slice';
import PayableWidget from '../../../components/PayableWidget/PayableWidget';
import {
  HiOutlineShoppingCart,
  HiOutlineCalendarDays,
  HiOutlineCreditCard,
} from 'react-icons/hi2';
import { CalendarDays, UserCheck } from 'lucide-react';
import { cn } from '@/core/utils/helpers/string.helper';
import { DASH_SUB } from '../../../components/DashboardWidgets/dashboardConstants';
import {
  DiningVotePanel,
  MarketSchedulePanel,
  QuickAccessPanel,
  HowToGuidePanel,
} from '../../../components/DashboardWidgets/DashboardWidgets';
import { useDashboardOperations } from '../../../hooks/useDashboardOperations';

const VIEW_LINKS = [
  {
    to: '/markets',
    icon: HiOutlineShoppingCart,
    title: 'Market Schedule & Purchases',
    sub: 'Month chart, entries and history',
  },
  {
    to: '/events?view=markets',
    icon: HiOutlineCalendarDays,
    title: 'Duty Calendar',
    sub: 'Pick your market dates in Events',
  },
  {
    to: '/payments',
    icon: HiOutlineCreditCard,
    title: 'Payments & Invoices',
    sub: 'Pay bills via UPI and review settlement receipts',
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

const UserDashboard = memo(function UserDashboard() {
  const dispatch = useDispatch();

  const {
    userMealPayable,
    userGasBillPayable,
    isUserStatsLoading: isLoading,
    userStatsLoaded,
    isMealPayableError,
    isGasBillPayableError,
    lastFetchedAt,
  } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const isFresh = userStatsLoaded && lastFetchedAt && Date.now() - lastFetchedAt < 60000;
    if (!isFresh) {
      dispatch(fetchUserDashboardStats());
    }
  }, [dispatch, userStatsLoaded, lastFetchedAt]);

  /* Re-fetch when tab regains visibility or focus */
  const lastRefetchRef = useRef(0);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastRefetchRef.current < 1000) return;
      lastRefetchRef.current = now;
      dispatch(fetchUserDashboardStats());
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [dispatch]);

  const { greetLabel, monthLabel, periodLabel, vote, schedule } = useDashboardOperations(user);

  const [openGuide, setOpenGuide] = useState('vote');
  const toggleGuide = useCallback((id) => {
    setOpenGuide((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div className="dashboard-user-grid">
      {/* ── Header ── */}
      <header className="dashboard-header flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-caption font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <UserCheck className="h-3.5 w-3.5 text-[var(--brand-hover)]" aria-hidden="true" />
            <span>
              {greetLabel}
              {user?.name ? `, ${user.name}` : ''}
            </span>
          </div>
          <h1 className="text-foreground">Member Dashboard</h1>
          <p className={cn('text-sm', DASH_SUB)}>
            Your real-time meal balance, daily dining vote, and monthly market duties.
          </p>
        </div>

        <span className="inline-flex shrink-0 self-start sm:self-end items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-1.5 text-caption font-semibold text-[var(--text-secondary)] tabular-nums">
          <CalendarDays className="h-3.5 w-3.5 text-[var(--brand-hover)]" aria-hidden="true" />
          <span>{monthLabel || periodLabel}</span>
        </span>
      </header>

      {/* ── Row 1: Total Due (5 cols) + Market Schedule (7 cols) ── */}
      <div className="dashboard-balance min-w-0">
        <PayableWidget
          mealPayable={userMealPayable?.payableAmount}
          gasBillPayable={userGasBillPayable?.payableAmount}
          mealPaymentStatus={userMealPayable?.paymentStatus ?? null}
          gasBillStatus={userGasBillPayable?.status ?? null}
          isLoading={isLoading && !userStatsLoaded}
          onRetry={() => dispatch(fetchUserDashboardStats())}
          isLoaded={userStatsLoaded}
          isMealError={isMealPayableError}
          isGasError={isGasBillPayableError}
        />
      </div>

      <MarketSchedulePanel {...schedule} className="h-full" />

      {/* ── Row 2: Dining Vote (5 cols, 2x2 grid) + Quick Access (7 cols) ── */}
      <DiningVotePanel {...vote} layout="grid" className="h-full" />

      <QuickAccessPanel
        links={VIEW_LINKS}
        footerTo="/markets"
        footerLabel="View all markets"
        className="h-full"
      />

      {/* ── Row 3: How to Use (Full 12 cols, 2 balanced accordion columns) ── */}
      <HowToGuidePanel
        items={GUIDE_ITEMS}
        openGuide={openGuide}
        onToggleGuide={toggleGuide}
        columns={2}
      />
    </div>
  );
});

export default UserDashboard;
