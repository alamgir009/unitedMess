import { memo } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/core/utils/helpers/string.helper';
import Button from '@/shared/components/ui/Button/Button';
import ScheduleDay from '../ScheduleDay/ScheduleDay';
import {
  HiOutlineCheckCircle,
  HiOutlineClock,
} from 'react-icons/hi2';
import { FiAlertCircle } from 'react-icons/fi';
import {
  CalendarDays,
  UtensilsCrossed,
  ShoppingBag,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  ListChecks,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  DASH_SUB,
  DASH_BRAND,
  DASH_FOCUS,
  DASH_PILL,
  TONE_BOX,
  VOTE_OPTIONS,
  isUserDuty,
} from './dashboardConstants';

export const DashboardSectionHead = memo(function DashboardSectionHead({
  icon: Icon,
  tone = 'brand',
  title,
  sub,
  right,
  id,
}) {
  return (
    <header className="dashboard-section-head">
      <div className="flex items-center gap-3 min-w-0">
        <span
          aria-hidden="true"
          className={cn(
            'shrink-0 flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)]',
            TONE_BOX[tone] ?? TONE_BOX.brand,
          )}
        >
          <Icon className="h-[17px] w-[17px]" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h3 id={id} className="dashboard-section-title truncate">
            {title}
          </h3>
          {sub && (
            <p className={cn('text-caption truncate mt-0.5', DASH_SUB)}>{sub}</p>
          )}
        </div>
      </div>
      {right && <div className="dashboard-header-meta shrink-0">{right}</div>}
    </header>
  );
});

export const DashboardErrorPanel = memo(function DashboardErrorPanel({
  message,
  onRetry,
  tall = false,
}) {
  return (
    <div
      className={cn(
        'mt-4 rounded-[var(--radius-lg)] border border-danger-border bg-danger-bg p-4 flex flex-col items-center justify-center text-center gap-2.5',
        tall ? 'min-h-[180px]' : 'min-h-[152px]',
      )}
      role="alert"
    >
      <FiAlertCircle size={18} className="text-danger-text" aria-hidden="true" />
      <p className="text-sm font-medium text-foreground">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
});

export const DiningVotePanel = memo(function DiningVotePanel({
  pollStatus,
  isPollLoading,
  pollError,
  effectiveSel,
  myVote,
  myIsManualOverride,
  totals,
  votesCount,
  voteDateLabel,
  currentLabel,
  hasUnsavedChange,
  canSubmit,
  voteBusy,
  isVoting,
  onSelectOption,
  onSubmit,
  onRetry,
  layout = 'list',
  className,
}) {
  const isGrid = layout === 'grid';

  return (
    <section
      aria-labelledby="dining-vote-heading"
      className={cn('dashboard-panel dashboard-vote flex flex-col p-4 sm:p-5', className)}
    >
      <DashboardSectionHead
        id="dining-vote-heading"
        icon={UtensilsCrossed}
        tone="amber"
        title="Dining Vote"
        sub={`Applies to ${voteDateLabel}`}
        right={
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-semibold',
              myVote ? DASH_PILL.success : DASH_PILL.neutral,
            )}
          >
            {myVote ? (
              <HiOutlineCheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <HiOutlineClock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{myVote ? (myIsManualOverride ? 'Manual' : 'Recorded') : 'Pending'}</span>
          </span>
        }
      />

      {isPollLoading && !pollStatus && (
        <div className="mt-4" aria-hidden="true">
          <div className={cn('grid gap-2', isGrid ? 'grid-cols-2' : 'grid-cols-1')}>
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-12 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              />
            ))}
          </div>
          <div className="mt-4 h-11 rounded-[var(--radius-md)] bg-[var(--bg-surface)]" />
        </div>
      )}

      <span className="sr-only" role="status">
        {isPollLoading && !pollStatus ? 'Loading dining vote' : ''}
      </span>

      {pollError && !pollStatus && (
        <DashboardErrorPanel
          message="Couldn't load the dining vote."
          onRetry={onRetry}
          tall
        />
      )}

      {pollError && pollStatus && (
        <p
          className="mt-3 flex flex-wrap items-center gap-1.5 text-caption text-danger-text"
          role="alert"
        >
          <FiAlertCircle size={13} aria-hidden="true" />
          <span>Couldn&apos;t refresh — showing last saved vote.</span>
          <button
            type="button"
            onClick={onRetry}
            className="underline underline-offset-2 font-semibold rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            Retry
          </button>
        </p>
      )}

      {!pollError && (pollStatus || !isPollLoading) && (
        <>
          <div
            className={cn(
              'mt-4 grid gap-2 min-w-0',
              isGrid ? 'grid-cols-1 min-[460px]:grid-cols-2' : 'grid-cols-1',
            )}
            role="group"
            aria-label="Dining options"
          >
            {VOTE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isActive = effectiveSel === option.id;
              const count = totals[option.id];
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectOption(option.id)}
                  disabled={voteBusy}
                  aria-pressed={isActive}
                  aria-label={`Select ${option.label}`}
                  className={cn(
                    'flex items-center gap-2.5 min-h-[48px] w-full rounded-[var(--radius-lg)] border px-3 py-2 text-left',
                    'motion-safe:transition-[background-color,border-color] motion-safe:duration-150',
                    DASH_FOCUS,
                    isActive
                      ? 'border-[var(--brand)] bg-[var(--tint-bg)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)]',
                    voteBusy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'shrink-0 flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border',
                      isActive
                        ? option.dotCls
                        : 'border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-tight text-foreground">
                      {option.label}
                    </span>
                    <span className={cn('block text-caption mt-0.5 truncate', DASH_SUB)}>
                      {option.description}
                    </span>
                  </span>

                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-caption font-semibold tabular-nums',
                      isActive
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--tint-border)]'
                        : 'text-[var(--text-secondary)]',
                    )}
                  >
                    {count}v
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-auto pt-4">
            {votesCount === 0 && !isPollLoading && !pollError && (
              <p className={cn('mb-2 text-caption', DASH_SUB)}>
                No selections yet — be the first to vote.
              </p>
            )}

            <div className="flex items-center justify-between gap-2 text-caption">
              <span className={cn('truncate', DASH_SUB)}>
                Current:{' '}
                <span className="font-semibold text-foreground">{currentLabel}</span>
              </span>
              {hasUnsavedChange && (
                <span className={cn('shrink-0 font-semibold', DASH_BRAND)}>
                  Unsaved change
                </span>
              )}
            </div>

            <Button
              fullWidth
              variant="primary"
              size="md"
              onClick={onSubmit}
              disabled={!canSubmit}
              isLoading={isVoting}
              className="dashboard-action mt-2.5"
            >
              {myVote ? 'Update vote' : 'Submit vote'}
            </Button>
          </div>
        </>
      )}
    </section>
  );
});

export const MarketSchedulePanel = memo(function MarketSchedulePanel({
  monthLabel,
  dayList,
  selectedDay,
  activeDayKey,
  myDutyDaysCount,
  isMyDuty,
  isDutyCompleted,
  showSchedSkeleton,
  showSchedError,
  showSchedEmpty,
  schedError,
  todayStr,
  currentUserId,
  onSelectDay,
  onRetry,
  className,
}) {
  return (
    <section
      aria-labelledby="market-schedule-heading"
      className={cn('dashboard-panel dashboard-duty flex flex-col p-4 sm:p-5', className)}
    >
      <DashboardSectionHead
        id="market-schedule-heading"
        icon={CalendarDays}
        tone="emerald"
        title="Market Schedule"
        sub={`${monthLabel}${
          myDutyDaysCount > 0
            ? ` · ${myDutyDaysCount} ${myDutyDaysCount === 1 ? 'my duty' : 'my duties'}`
            : ''
        }`}
        right={
          dayList.length > 0 ? (
            <span className="dashboard-duty-count">
              {dayList.length} duty {dayList.length === 1 ? 'day' : 'days'}
            </span>
          ) : null
        }
      />

      {showSchedSkeleton && (
        <div className="mt-4" aria-hidden="true">
          <div className="grid grid-cols-5 min-[420px]:grid-cols-7 gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2">
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="w-full aspect-square rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              />
            ))}
          </div>
          <div className="mt-3 h-16 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
        </div>
      )}

      <span className="sr-only" role="status">
        {showSchedSkeleton ? 'Loading market schedule' : ''}
      </span>

      {showSchedError && (
        <DashboardErrorPanel
          message="Couldn't load the market schedule."
          onRetry={onRetry}
        />
      )}

      {schedError && dayList.length > 0 && (
        <p
          className="mt-3 flex flex-wrap items-center gap-1.5 text-caption text-danger-text"
          role="alert"
        >
          <FiAlertCircle size={13} aria-hidden="true" />
          <span>Couldn&apos;t refresh — showing last saved schedule.</span>
          <button
            type="button"
            onClick={onRetry}
            className="underline underline-offset-2 font-semibold rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            Retry
          </button>
        </p>
      )}

      {showSchedEmpty && (
        <div className="mt-4 min-h-[168px] rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 flex flex-col items-center justify-center text-center gap-2.5">
          <CalendarDays size={20} className={DASH_BRAND} aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">
            No market duties scheduled for {monthLabel}.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link to="/events?view=markets">Pick your dates</Link>
          </Button>
        </div>
      )}

      {!showSchedSkeleton && !showSchedError && !showSchedEmpty && (
        <>
          <div
            className="dashboard-days"
            role="group"
            aria-label={`Duty days in ${monthLabel}`}
          >
            {dayList.map((day) => (
              <ScheduleDay
                key={day.key}
                date={day.date}
                isSelected={day.key === activeDayKey}
                isToday={day.date.toDateString() === todayStr}
                isOwnDuty={isUserDuty(day.user, currentUserId)}
                onSelect={() => onSelectDay(day.key)}
              />
            ))}
          </div>

          <div className="mt-auto pt-3">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2.5 min-h-[60px]">
              {selectedDay?.user ? (
                <>
                  <span
                    aria-hidden="true"
                    className="shrink-0 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs font-bold text-foreground"
                  >
                    {selectedDay.user.image ? (
                      <img
                        src={selectedDay.user.image}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      (selectedDay.user.name?.charAt(0) ?? '?').toUpperCase()
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {selectedDay.user.name}
                    </p>
                    <p className={cn('text-caption truncate', DASH_SUB)}>
                      {format(selectedDay.date, 'EEEE, MMM d, yyyy')}
                    </p>
                  </div>
                  {(isDutyCompleted || isMyDuty) && (
                    <span className={cn('shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-semibold', DASH_PILL.success)}>
                      {isDutyCompleted ? (
                        <>
                          <CheckCircle2 size={12} aria-hidden="true" />
                          <span>Completed</span>
                        </>
                      ) : (
                        <span>On duty</span>
                      )}
                    </span>
                  )}
                </>
              ) : (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    No member assigned
                  </p>
                  <p className={cn('text-caption truncate', DASH_SUB)}>
                    {selectedDay
                      ? format(selectedDay.date, 'EEEE, MMM d, yyyy')
                      : monthLabel}
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
});

export const QuickAccessPanel = memo(function QuickAccessPanel({
  links,
  footerTo = '/markets',
  footerLabel = 'View all markets',
  onPrefetchAnalytics,
  className,
}) {
  return (
    <section
      aria-labelledby="quick-access-heading"
      className={cn('dashboard-panel dashboard-links flex flex-col p-4 sm:p-5', className)}
    >
      <DashboardSectionHead
        id="quick-access-heading"
        icon={ShoppingBag}
        tone="blue"
        title="Quick Access"
        sub="Shortcuts across schedules & reports"
      />

      <nav aria-label="Quick navigation links" className="mt-4 grid grid-cols-1 gap-2 min-w-0">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.to}
              to={link.to}
              onPointerEnter={link.to === '/admin/analytics' ? onPrefetchAnalytics : undefined}
              onFocus={link.to === '/admin/analytics' ? onPrefetchAnalytics : undefined}
              className={cn(
                'group flex w-full min-w-0 max-w-full items-center gap-3 overflow-hidden min-h-[52px] rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2',
                'motion-safe:transition-[background-color,border-color] motion-safe:duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)]',
                DASH_FOCUS,
              )}
            >
              <span
                aria-hidden="true"
                className="shrink-0 flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-info-border bg-info-bg text-info-text"
              >
                <Icon size={15} strokeWidth={2} />
              </span>
              <span className="min-w-0 flex-1 overflow-hidden">
                <span className="block truncate text-sm font-semibold leading-tight text-foreground">
                  {link.title}
                </span>
                <span className={cn('block truncate text-caption mt-0.5', DASH_SUB)}>
                  {link.sub}
                </span>
              </span>
              <ChevronRight
                size={15}
                aria-hidden="true"
                className={cn(
                  'shrink-0 motion-safe:transition-transform motion-safe:duration-150 group-hover:translate-x-0.5',
                  DASH_SUB,
                )}
              />
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-3">
        <Button asChild variant="outline" size="md" fullWidth className="dashboard-action">
          <Link to={footerTo}>
            <span>{footerLabel}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
});

export const HowToGuidePanel = memo(function HowToGuidePanel({
  items,
  openGuide,
  onToggleGuide,
  columns = 1,
  className,
}) {
  return (
    <section
      aria-labelledby="how-to-use-heading"
      className={cn('dashboard-panel dashboard-guide flex flex-col p-4 sm:p-5', className)}
    >
      <DashboardSectionHead
        id="how-to-use-heading"
        icon={ListChecks}
        tone="violet"
        title="How to Use"
        sub="Quick reference for everyday workflows"
      />

      <div
        className={cn(
          'mt-4 grid gap-2 items-start min-w-0',
          columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1',
        )}
      >
        {items.map((item) => {
          const isOpen = openGuide === item.id;
          return (
            <div
              key={item.id}
              className="w-full min-w-0 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)]"
            >
              <button
                type="button"
                onClick={() => onToggleGuide(item.id)}
                aria-expanded={isOpen}
                aria-controls={isOpen ? `how-to-${item.id}` : undefined}
                className={cn(
                  'flex w-full items-center gap-2.5 min-h-[46px] rounded-[var(--radius-lg)] px-3.5 py-2 text-left',
                  'motion-safe:transition-colors motion-safe:duration-150 hover:bg-[var(--bg-raised)]',
                  DASH_FOCUS,
                )}
              >
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                  {item.title}
                </span>
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  className={cn(
                    'shrink-0 motion-safe:transition-transform motion-safe:duration-200',
                    DASH_SUB,
                    isOpen && 'rotate-180',
                  )}
                />
              </button>

              {isOpen && (
                <div
                  id={`how-to-${item.id}`}
                  className="border-t border-[var(--border-subtle)] px-3.5 py-3"
                >
                  <p className={cn('text-xs leading-relaxed', DASH_SUB)}>{item.body}</p>
                  <Link
                    to={item.to}
                    className={cn(
                      'mt-2 inline-flex min-h-[36px] items-center gap-1 rounded text-xs font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]',
                      DASH_BRAND,
                    )}
                  >
                    <span>{item.linkLabel}</span>
                    <ChevronRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
});
