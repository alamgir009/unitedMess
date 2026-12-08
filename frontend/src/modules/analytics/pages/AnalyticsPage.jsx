import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
    Activity,
    ArrowLeft,
    Calculator,
    Calendar,
    ChevronDown,
    Info,
    RefreshCw,
    ShoppingBag,
    TrendingUp,
    Users,
    Utensils,
    Wallet,
} from 'lucide-react';
import MainLayout from '@/shared/components/layout/MainLayout/MainLayout';
import Button from '@/shared/components/ui/Button/Button';
import MemberFilter from '../components/MemberFilter';
import MonthFilter from '../components/MonthFilter';
import ReportActions from '../components/ReportActions';
import PercentChange from '../components/PercentChange';
import { analyticsApi, useGetAnalyticsReportQuery } from '../store/analytics.api';
import { ALL_MEMBERS, selectMember, selectMonth, selectReport } from '../store/analytics.slice';
import useAnalyticsSession from '../hooks/useAnalyticsSession';
import { loadAnalyticsCharts } from '../utils/preload';
import { formatCount, formatMoney } from '../utils/format';
import { cn } from '@/core/utils/helpers/string.helper';
import '../styles/analytics.css';

const ReportCharts = lazy(loadAnalyticsCharts);
const monthLabel = (key) =>
    new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
        new Date(`${key}-01T00:00:00Z`),
    );

const METRIC_TONES = {
    brand: 'border-[var(--tint-border)] bg-[var(--tint-bg)] text-[var(--tint-text)]',
    success: 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-text)]',
    info: 'border-[var(--info-border)] bg-[var(--info-bg)] text-[var(--info-text)]',
    warning: 'border-[var(--warning-border)] bg-[var(--warning-bg)] text-[var(--warning-text)]',
};

function Skeleton() {
    return (
        <div role="status" aria-label="Loading analytics" className="space-y-5">
            <span className="sr-only">Loading analytics…</span>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((key) => (
                    <div key={key} className="h-[118px] analytics-panel bg-[var(--bg-surface)]" />
                ))}
            </div>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="h-80 analytics-panel bg-[var(--bg-surface)]" />
                <div className="h-80 analytics-panel bg-[var(--bg-surface)]" />
            </div>
        </div>
    );
}

const Metric = memo(function Metric({ label, value, note, icon: Icon, tone = 'brand' }) {
    return (
        <div className="analytics-panel flex h-full min-w-0 flex-col justify-between p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <dt className="text-caption font-medium analytics-secondary">{label}</dt>
                    <dd className="mt-1.5 text-[clamp(1.375rem,1.25rem+0.5vw,1.6875rem)] font-semibold leading-snug tracking-tight tabular-nums text-foreground [overflow-wrap:anywhere]">
                        {value}
                    </dd>
                </div>
                {Icon && (
                    <span
                        aria-hidden="true"
                        className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border',
                            METRIC_TONES[tone] ?? METRIC_TONES.brand,
                        )}
                    >
                        <Icon className="h-[17px] w-[17px]" strokeWidth={2} />
                    </span>
                )}
            </div>
            <p className="mt-2.5 text-caption analytics-secondary leading-snug">{note}</p>
        </div>
    );
});

export default function AnalyticsPage() {
    const dispatch = useDispatch();
    const { ui, viewerId, epoch, windowKey, enabled } = useAnalyticsSession();
    const { report, member, selectedMonth } = ui;
    const args = useMemo(
        () => ({ viewerId, epoch, windowKey, report, memberId: member._id }),
        [viewerId, epoch, windowKey, report, member._id],
    );
    const query = useGetAnalyticsReportQuery(args, { skip: !enabled });
    const previousArgs = useRef(args);
    useEffect(() => {
        if (previousArgs.current !== args) {
            dispatch(analyticsApi.util.getRunningQueryThunk('getAnalyticsReport', previousArgs.current))?.abort();
            previousArgs.current = args;
        }
    }, [args, dispatch]);

    const changeMember = useCallback((value) => dispatch(selectMember(value)), [dispatch]);
    const changeMonth = useCallback((value) => dispatch(selectMonth(value)), [dispatch]);
    const data = ui.accessError || query.error?.status === 404 ? null : query.currentData;
    const failure = ui.accessError || query.error;
    const error = failure?.message;
    const loading = !data && !error;
    const refresh = () => {
        if (enabled && !query.isUninitialized) void query.refetch();
    };

    const month = data?.monthly.find((row) => row.month === selectedMonth) || data?.monthly[2];
    const daily = useMemo(
        () => data?.daily.filter((row) => row.date.startsWith(month?.month) && row.date <= data.asOf) || [],
        [data, month?.month],
    );
    const members = useMemo(
        () => data?.members.filter((row) => row.month === month?.month) || [],
        [data, month?.month],
    );
    const isMarket = report === 'market';
    const countLabel = isMarket ? 'Markets completed' : 'Total meals';

    return (
        <MainLayout>
            <div className="analytics mx-auto w-full max-w-7xl min-w-0 space-y-5 sm:space-y-6">
                {/* ── Header ── */}
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                        <Link
                            to="/dashboard"
                            className="analytics-back inline-flex items-center gap-1.5 text-caption font-semibold analytics-secondary hover:text-[var(--analytics-primary)] motion-safe:transition-colors rounded-[var(--radius-sm)]"
                        >
                            <ArrowLeft size={14} aria-hidden="true" />
                            <span>Dashboard</span>
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">Analytics</h1>
                        <p className="text-sm analytics-secondary">
                            Market spending and meals across the last three months.
                        </p>
                    </div>

                    <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <ReportActions report={report} memberId={member._id} enabled={enabled} />
                            <Button
                                variant="secondary"
                                onClick={refresh}
                                disabled={!enabled || query.isFetching}
                            >
                                <RefreshCw
                                    size={15}
                                    className={cn(query.isFetching && 'animate-spin')}
                                    aria-hidden="true"
                                />
                                <span>Refresh reports</span>
                            </Button>
                        </div>
                        <p role="status" className="min-h-4 text-caption analytics-secondary tabular-nums" aria-live="polite">
                            {query.isFetching && data
                                ? 'Refreshing in background…'
                                : query.fulfilledTimeStamp && data
                                  ? `Updated ${new Intl.DateTimeFormat('en-IN', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        second: '2-digit',
                                        timeZone: 'Asia/Kolkata',
                                    }).format(query.fulfilledTimeStamp)} IST`
                                  : ''}
                        </p>
                    </div>
                </header>

                {/* ── 12-Col Filter Control Deck (Equal 4 + 4 + 4 Mathematical Grid) ── */}
                <section
                    className="analytics-panel p-4 sm:p-5 grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end"
                    aria-label="Analytics filters"
                >
                    <div className="min-w-0">
                        <span className="block text-caption font-semibold uppercase tracking-wider analytics-secondary mb-2">
                            Report
                        </span>
                        <div className="analytics-segmented segmented-control w-full" role="group" aria-label="Report type">
                            {['market', 'meal'].map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    className="segmented-control-button gap-2"
                                    aria-pressed={report === key}
                                    onClick={() => dispatch(selectReport(key))}
                                >
                                    {key === 'market' ? (
                                        <ShoppingBag size={15} aria-hidden="true" />
                                    ) : (
                                        <Utensils size={15} aria-hidden="true" />
                                    )}
                                    <span>{key === 'market' ? 'Market' : 'Meal'}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="min-w-0">
                        <MemberFilter value={member} onChange={changeMember} />
                    </div>

                    {data && (
                        <div className="min-w-0">
                            <MonthFilter
                                months={data.monthly}
                                value={month.month}
                                currentMonth={data.asOf.slice(0, 7)}
                                onChange={changeMonth}
                            />
                        </div>
                    )}
                </section>

                {/* ── Body ── */}
                {loading ? (
                    <Skeleton />
                ) : error && !data ? (
                    <section role="alert" className="analytics-panel p-6 sm:p-8 space-y-4">
                        <h2 className="text-lg font-semibold text-foreground">
                            {failure.status === 403 ? '403 — Access denied' : 'Report unavailable'}
                        </h2>
                        <p className="text-sm analytics-secondary">{error}</p>
                        <div className="flex flex-wrap gap-3">
                            {enabled && (
                                <Button type="button" variant="outline" onClick={refresh}>
                                    Retry report
                                </Button>
                            )}
                            {member._id && (
                                <Button type="button" variant="outline" onClick={() => changeMember(ALL_MEMBERS)}>
                                    Clear member filter
                                </Button>
                            )}
                        </div>
                    </section>
                ) : (
                    data && (
                        <>
                            {error && (
                                <div
                                    role="alert"
                                    className="rounded-[var(--radius-xl)] border border-danger-border bg-danger-bg px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                                >
                                    <p className="text-sm text-danger-text font-medium">
                                        Couldn’t refresh. Showing the last successful report. {error}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={refresh}
                                        disabled={query.isFetching}
                                    >
                                        Retry report
                                    </Button>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
                                    {monthLabel(month.month)}
                                </h2>
                                <span className="inline-flex items-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-1 text-caption font-medium analytics-secondary tabular-nums">
                                    {member.name} · through {data.asOf} · IST
                                </span>
                            </div>

                            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <Metric
                                    label={isMarket ? 'Market spending' : 'Estimated meal amount'}
                                    value={formatMoney(month.amount)}
                                    note={isMarket ? 'Logged purchases only' : 'Own meals + guest meals'}
                                    icon={Wallet}
                                    tone="brand"
                                />
                                <Metric
                                    label={countLabel}
                                    value={formatCount(month.count)}
                                    note={isMarket ? 'One logged purchase per member per day' : 'Includes guest meals'}
                                    icon={isMarket ? ShoppingBag : Utensils}
                                    tone="success"
                                />
                                <Metric
                                    label={isMarket ? 'Average per market' : 'Average per meal'}
                                    value={formatMoney(month.average)}
                                    note="Amount divided by count"
                                    icon={Calculator}
                                    tone="info"
                                />
                                <Metric
                                    label="Amount vs previous month"
                                    value={<PercentChange value={month.delta} />}
                                    note={
                                        month === data.monthly[0]
                                            ? 'Earlier month outside report window'
                                            : month.delta === null
                                              ? 'No non-zero previous amount to compare'
                                              : month.month === data.asOf.slice(0, 7)
                                                ? 'Month to date vs previous full month'
                                                : 'Compared with previous full month'
                                    }
                                    icon={Activity}
                                    tone="warning"
                                />
                            </dl>

                            {!isMarket && (
                                <div className="flex items-start gap-2.5 rounded-[var(--radius-xl)] border border-[var(--info-border)] bg-[var(--info-bg)] px-4 py-3 text-xs sm:text-sm text-[var(--info-text)]">
                                    <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                                    <p>
                                        Meal amounts are daily estimates rounded to paise: own meals at the monthly mess rate, plus each member’s guest charge. Rates use all mess activity, as billing does. Fixed fees and invoice adjustments are excluded.
                                    </p>
                                </div>
                            )}

                            {month.count === 0 && (
                                <section className="analytics-panel p-6" role="status">
                                    <h2 className="text-base font-semibold text-foreground">
                                        No {isMarket ? 'completed markets' : 'meals'} in this month
                                    </h2>
                                    <p className="mt-1.5 text-sm analytics-secondary">
                                        Choose another month or member to explore their activity.
                                    </p>
                                </section>
                            )}

                            <Suspense
                                fallback={
                                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2" role="status" aria-label="Loading charts">
                                        <div className="h-80 analytics-panel bg-[var(--bg-surface)]" />
                                        <div className="h-80 analytics-panel bg-[var(--bg-surface)]" />
                                    </div>
                                }
                            >
                                <ReportCharts monthly={data.monthly} daily={daily} month={month} report={report} />
                            </Suspense>

                            {/* ── 6 + 6 Bento Data Tables (Identical 72px Aligned Card Headers) ── */}
                            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
                                <section className="analytics-panel flex flex-col min-w-0 overflow-hidden lg:col-span-6">
                                    <div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-[var(--border-default)] px-4 py-3.5 sm:px-5">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span aria-hidden="true" className="shrink-0 flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--tint-border)] bg-[var(--tint-bg)] text-[var(--tint-text)]">
                                                <TrendingUp size={15} strokeWidth={2} />
                                            </span>
                                            <div className="min-w-0">
                                                <h2 className="text-base font-semibold tracking-tight text-foreground truncate">Monthly data</h2>
                                                <p className="text-caption analytics-secondary truncate">
                                                    Three-month totals and month-over-month change.
                                                </p>
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-caption font-semibold tabular-nums analytics-secondary">
                                            {data.monthly.length}
                                        </span>
                                    </div>
                                    <div className="overflow-x-auto flex-1">
                                        <table className="analytics-table">
                                            <caption className="sr-only">Exact three-month totals for {member.name}</caption>
                                            <thead>
                                                <tr>
                                                    <th scope="col">Month</th>
                                                    <th scope="col">{countLabel}</th>
                                                    <th scope="col">Amount</th>
                                                    <th scope="col">Average</th>
                                                    <th scope="col">MoM</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {data.monthly.map((row) => (
                                                    <tr key={row.month}>
                                                        <th scope="row" className="font-semibold text-foreground">{row.label}</th>
                                                        <td>{formatCount(row.count)}</td>
                                                        <td className="font-semibold text-foreground">{formatMoney(row.amount)}</td>
                                                        <td>{formatMoney(row.average)}</td>
                                                        <td><PercentChange value={row.delta} /></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>

                                <section className="analytics-panel flex flex-col min-w-0 overflow-hidden lg:col-span-6">
                                    <div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-[var(--border-default)] px-4 py-3.5 sm:px-5">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span aria-hidden="true" className="shrink-0 flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-text)]">
                                                <Users size={15} strokeWidth={2} />
                                            </span>
                                            <div className="min-w-0">
                                                <h2 className="text-base font-semibold tracking-tight text-foreground truncate">
                                                    Members · {month.label}
                                                </h2>
                                                <p className="text-caption analytics-secondary truncate">
                                                    Active, approved members with activity in this month.
                                                </p>
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-caption font-semibold tabular-nums analytics-secondary">
                                            {members.length}
                                        </span>
                                    </div>
                                    {members.length ? (
                                        <div className="max-h-80 overflow-auto">
                                            <table className="analytics-table">
                                                <caption className="sr-only">Per-member {report} totals for {month.label}</caption>
                                                <thead>
                                                    <tr>
                                                        <th scope="col">Member</th>
                                                        <th scope="col">{countLabel}</th>
                                                        <th scope="col">Amount</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {members.map((row) => (
                                                        <tr key={row.memberId}>
                                                            <th scope="row">
                                                                <span className="block font-semibold text-foreground">{row.name}</span>
                                                                <span className="block text-caption font-normal analytics-secondary">{row.email}</span>
                                                            </th>
                                                            <td>{formatCount(row.count)}</td>
                                                            <td className="font-semibold text-foreground">{formatMoney(row.amount)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className="p-5 text-sm analytics-secondary">No member activity to show.</p>
                                    )}
                                </section>
                            </div>

                            <details className="analytics-panel overflow-hidden p-4 sm:p-5">
                                <summary className="analytics-disclosure">
                                    <span className="inline-flex items-center gap-2.5">
                                        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                                            <Calendar size={15} strokeWidth={2} />
                                        </span>
                                        <span>Daily data · {month.label}</span>
                                    </span>
                                    <ChevronDown size={17} aria-hidden="true" />
                                </summary>
                                <div className="mt-4 overflow-auto max-h-96 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                                    <table className="analytics-table">
                                        <caption className="sr-only">Exact daily values for the trend chart</caption>
                                        <thead>
                                            <tr>
                                                <th scope="col">Date (IST)</th>
                                                <th scope="col" className="analytics-members-cell">Members</th>
                                                <th scope="col">{countLabel}</th>
                                                <th scope="col">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {daily.map((row) => (
                                                <tr key={row.date}>
                                                    <th scope="row" className="font-semibold text-foreground">{row.date}</th>
                                                    <td className="analytics-members-cell">
                                                        {row.members?.length ? (
                                                            <ul className="analytics-daily-members" aria-label={`Members active on ${row.date}`}>
                                                                {row.members.map((entry) => (
                                                                    <li key={entry.memberId}>
                                                                        <span className="min-w-0">
                                                                            <span className="block font-medium text-foreground break-words">{entry.name}</span>
                                                                            <span className="block text-caption analytics-secondary break-all">{entry.email}</span>
                                                                        </span>
                                                                        <span className="shrink-0 text-right">
                                                                            <span className="block font-semibold tabular-nums text-foreground">{formatMoney(entry.amount)}</span>
                                                                            <span className="block text-caption analytics-secondary">
                                                                                {formatCount(entry.count)} {isMarket ? 'market' : 'meal'}
                                                                                {entry.count === 1 ? '' : 's'}
                                                                            </span>
                                                                        </span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        ) : (
                                                            <span className="analytics-secondary" aria-label="No member activity">—</span>
                                                        )}
                                                    </td>
                                                    <td>{formatCount(row.count)}</td>
                                                    <td className="font-semibold text-foreground">{formatMoney(row.amount)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        </>
                    )
                )}
            </div>
        </MainLayout>
    );
}
