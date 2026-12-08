import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPollStatus, voteMealPoll } from '@/modules/meal/store/meal.slice';
import { fetchMarketSchedule, reset as resetMarket } from '@/modules/market/store/market.slice';
import marketService from '@/modules/market/services/market.service';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import {
  VOTE_BASE_TOTALS,
  VOTE_OPTIONS,
  isUserDuty,
} from '../components/DashboardWidgets/dashboardConstants';

export function useDashboardOperations(user) {
  const dispatch = useDispatch();
  const pollStatus = useSelector((state) => state.meal.pollStatus);
  const schedule = useSelector((state) => state.market.schedule);
  const isScheduleLoading = useSelector((state) => state.market.isScheduleLoading);

  /* ── Dining Vote ───────────────────────────────────────────── */
  const dateStr = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
  const [isPollLoading, setIsPollLoading] = useState(true);
  const [pollError, setPollError] = useState(false);

  const loadPoll = useCallback(() => {
    setPollError(false);
    setIsPollLoading(true);
    dispatch(fetchPollStatus(dateStr))
      .unwrap()
      .catch(() => setPollError(true))
      .finally(() => setIsPollLoading(false));
  }, [dispatch, dateStr]);

  useEffect(() => {
    loadPoll();
  }, [loadPoll]);

  const votes = useMemo(() => pollStatus?.votes ?? [], [pollStatus]);
  const stats = useMemo(() => pollStatus?.stats ?? {}, [pollStatus]);

  const voteDateLabel = useMemo(() => {
    try {
      return format(parseISO(dateStr), 'EEEE, MMMM do');
    } catch {
      return dateStr;
    }
  }, [dateStr]);

  const { myVote, myIsManualOverride } = useMemo(() => {
    const uid = user?._id || user?.id || null;
    if (!uid) return { myVote: null, myIsManualOverride: false };
    for (let i = 0; i < votes.length; i++) {
      const voterId = votes[i].user?._id || votes[i].user?.id || null;
      if (voterId && voterId === uid) {
        return {
          myVote: votes[i].type,
          myIsManualOverride: !!votes[i].isManualOverride,
        };
      }
    }
    return { myVote: null, myIsManualOverride: false };
  }, [user, votes]);

  const totals = useMemo(() => {
    const t = { ...VOTE_BASE_TOTALS };
    for (const { id } of VOTE_OPTIONS) {
      const fromStats = Number(stats?.[id]);
      const counted = votes.reduce((n, v) => n + (v.type === id ? 1 : 0), 0);
      const count = Number.isFinite(fromStats) && fromStats >= 0 ? fromStats : counted;
      t[id] = count;
      t.total += count;
    }
    return t;
  }, [stats, votes]);

  const [pendingSel, setPendingSel] = useState(null);
  const effectiveSel = pendingSel ?? myVote;
  const [isVoting, setIsVoting] = useState(false);
  const isVotingRef = useRef(false);

  useEffect(() => {
    if (pendingSel && myVote === pendingSel) setPendingSel(null);
  }, [pendingSel, myVote]);

  const handleVote = useCallback(async () => {
    const type = pendingSel;
    if (!type || isVotingRef.current) return;
    isVotingRef.current = true;
    setIsVoting(true);
    try {
      await dispatch(voteMealPoll({ type, date: dateStr })).unwrap();
      const label = VOTE_OPTIONS.find((o) => o.id === type)?.label ?? type;
      toast.success(`Voted · ${label}`);
    } catch (err) {
      toast.error(
        typeof err === 'string' ? err : err?.message ?? 'Failed to vote. Try again.',
      );
    } finally {
      isVotingRef.current = false;
      setIsVoting(false);
    }
  }, [dispatch, dateStr, pendingSel]);

  const currentLabel = useMemo(() => {
    if (!myVote) return 'Not set';
    return VOTE_OPTIONS.find((o) => o.id === myVote)?.label ?? myVote;
  }, [myVote]);

  const hasUnsavedChange = !!pendingSel && pendingSel !== myVote;
  const canSubmit = hasUnsavedChange && !isVoting && !isPollLoading;
  const voteBusy = isVoting || isPollLoading;

  /* ── Market Schedule ───────────────────────────────────────── */
  const { year, month, monthLabel, periodLabel, greetLabel } = useMemo(() => {
    const istNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const hour = istNow.getHours();
    let greet = 'Good evening';
    if (hour < 5 || hour >= 21) greet = 'Good night';
    else if (hour < 12) greet = 'Good morning';
    else if (hour < 17) greet = 'Good afternoon';

    return {
      year: istNow.getFullYear(),
      month: istNow.getMonth() + 1,
      monthLabel: format(istNow, 'MMMM yyyy'),
      periodLabel: format(istNow, 'MMM yyyy'),
      greetLabel: greet,
    };
  }, []);

  const [schedError, setSchedError] = useState(false);
  const [schedAttempted, setSchedAttempted] = useState(false);

  const loadSchedule = useCallback(() => {
    setSchedError(false);
    dispatch(fetchMarketSchedule({ year, month }))
      .unwrap()
      .catch(() => {
        setSchedError(true);
        dispatch(resetMarket());
      })
      .finally(() => setSchedAttempted(true));
  }, [dispatch, year, month]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const [monthMarkets, setMonthMarkets] = useState([]);
  useEffect(() => {
    let cancelled = false;
    const startDate = new Date(Date.UTC(year, month - 1, 1)).toISOString();
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59)).toISOString();
    marketService
      .getMarkets({ startDate, endDate, limit: 'all' })
      .then((res) => {
        if (cancelled) return;
        const payload = res?.data ?? res;
        setMonthMarkets(Array.isArray(payload?.markets) ? payload.markets : []);
      })
      .catch(() => {
        if (!cancelled) setMonthMarkets([]);
      });
    return () => {
      cancelled = true;
    };
  }, [year, month]);

  const currentUserId = user?._id || user?.id || null;

  const dayList = useMemo(() => {
    if (!Array.isArray(schedule)) return [];
    return schedule.map((day) => ({
      key: day._id || String(day.date),
      date: new Date(day.date),
      user: day.user ?? null,
    }));
  }, [schedule]);

  const myDutyDaysCount = useMemo(() => {
    if (!currentUserId || dayList.length === 0) return 0;
    return dayList.reduce((acc, d) => (isUserDuty(d.user, currentUserId) ? acc + 1 : acc), 0);
  }, [dayList, currentUserId]);

  const todayStr = useMemo(() => new Date().toDateString(), []);
  const todayTime = useMemo(() => new Date(todayStr).getTime(), [todayStr]);

  const defaultDayKey = useMemo(() => {
    const todayEntry = dayList.find((x) => x.date.toDateString() === todayStr);
    if (todayEntry) return todayEntry.key;
    const upcoming = dayList.find((x) => x.date.getTime() >= todayTime);
    return (upcoming || dayList[0])?.key ?? null;
  }, [dayList, todayStr, todayTime]);

  const [selectedDayKey, setSelectedDayKey] = useState(null);
  const activeDayKey =
    selectedDayKey != null && dayList.some((x) => x.key === selectedDayKey)
      ? selectedDayKey
      : defaultDayKey;

  const selectedDay = useMemo(
    () => dayList.find((x) => x.key === activeDayKey) ?? null,
    [dayList, activeDayKey],
  );

  const isMyDuty = useMemo(() => {
    if (!selectedDay?.user) return false;
    const uid = user?._id || user?.id || null;
    const dutyId = selectedDay.user._id || selectedDay.user.id || null;
    return !!uid && String(uid) === String(dutyId);
  }, [selectedDay, user]);

  const isDutyCompleted = useMemo(() => {
    if (!selectedDay?.user || monthMarkets.length === 0) return false;
    const dayKey = selectedDay.date.toISOString().slice(0, 10);
    const dutyId = selectedDay.user._id || selectedDay.user.id || null;
    if (!dutyId) return false;
    const isAdminRole = user?.role === 'admin';
    const uid = user?._id || user?.id || null;
    if (!isAdminRole && (!uid || String(dutyId) !== String(uid))) return false;
    return monthMarkets.some((m) => {
      if (!m?.date || new Date(m.date).toISOString().slice(0, 10) !== dayKey) return false;
      if (!isAdminRole) return true;
      const mUser = typeof m.user === 'object' ? (m.user?._id || m.user?.id) : m.user;
      return !!mUser && String(mUser) === String(dutyId);
    });
  }, [monthMarkets, selectedDay, user]);

  const showSchedSkeleton = dayList.length === 0 && (isScheduleLoading || !schedAttempted);
  const showSchedError = schedError && dayList.length === 0;
  const showSchedEmpty = schedAttempted && !isScheduleLoading && !schedError && dayList.length === 0;

  return {
    greetLabel,
    periodLabel,
    monthLabel,
    vote: {
      pollStatus,
      isPollLoading,
      pollError,
      effectiveSel,
      myVote,
      myIsManualOverride,
      totals,
      votesCount: votes.length,
      voteDateLabel,
      currentLabel,
      hasUnsavedChange,
      canSubmit,
      voteBusy,
      isVoting,
      onSelectOption: setPendingSel,
      onSubmit: handleVote,
      onRetry: loadPoll,
    },
    schedule: {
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
      onSelectDay: setSelectedDayKey,
      onRetry: loadSchedule,
    },
  };
}
