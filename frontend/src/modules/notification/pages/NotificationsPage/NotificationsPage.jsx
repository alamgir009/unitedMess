import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, RefreshCw, CheckCircle2, Send, ChevronDown, ChevronUp, Mail, AlertCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { cn } from '@/core/utils/helpers/string.helper';
import useNotifications from '../../hooks/useNotifications';
import NotificationItem from '../../components/NotificationItem/NotificationItem';
import NotificationService from '../../services/notification.service';
import { Spinner, Button, Input, Textarea } from '@/shared/components/ui';
import { HiOutlineBell } from 'react-icons/hi2';
import MainLayout from '@/shared/components/layout/MainLayout/MainLayout';
import toast from 'react-hot-toast';
import '@/shared/components/ui/SegmentedControl/segmented-control.css';

const FILTER_TABS = ['All', 'Unread', 'Action Required'];

const groupByDate = (notifications) => {
    const todayTs = new Date().setHours(0, 0, 0, 0);
    const yesterdayTs = todayTs - 86400000;
    const groups = new Map();
    for (const n of notifications) {
        const ts = new Date(n.createdAt).setHours(0, 0, 0, 0);
        const key = ts === todayTs
            ? 'Today'
            : ts === yesterdayTs
                ? 'Yesterday'
                : new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(n);
    }
    return groups;
};

const Skeleton = () => (
    <div className="space-y-1 p-2" aria-busy="true" aria-label="Loading notifications">
        {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg animate-pulse">
                <div className="shrink-0 w-7 h-7 rounded-lg bg-muted" />
                <div className="flex-1 space-y-1.5 py-0.5">
                    <div className="h-3 bg-muted rounded w-3/4" />
                    <div className="h-2.5 bg-muted rounded w-full" />
                    <div className="h-2 bg-muted rounded w-2/5" />
                </div>
            </div>
        ))}
    </div>
);

const AdminComposeCard = ({ onSent }) => {
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !message.trim()) return;
        setSubmitting(true);
        try {
            await NotificationService.sendAdminNotification({
                targetType: 'ALL',
                title: title.trim(),
                message: message.trim(),
                type: 'CUSTOM',
                priority: 'NORMAL',
            });
            toast.success('Notification sent to all users');
            setTitle('');
            setMessage('');
            onSent?.();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send notification');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="surface-raised rounded-[var(--radius-surface)] [box-shadow:var(--elevation-1)] overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-4 py-3 text-body font-semibold text-foreground hover:bg-muted/50 transition-colors"
            >
                <span className="flex items-center gap-2">
                    <Send className="w-4 h-4 text-primary" />
                    Send Notification to All Users
                </span>
                {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>

            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        key="compose-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <form onSubmit={handleSubmit} className="px-4 pb-4 space-y-3 pt-3">
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-caption font-medium text-muted-foreground">Title</label>
                                    <span className="text-caption text-muted-foreground">{title.length}/80</span>
                                </div>
                                <Input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value.slice(0, 80))}
                                    maxLength={80}
                                    placeholder="Notification title"
                                    required
                                    aria-label="Notification title"
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-caption font-medium text-muted-foreground">Message</label>
                                    <span className="text-caption text-muted-foreground">{message.length}/300</span>
                                </div>
                                <Textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value.slice(0, 300))}
                                    maxLength={300}
                                    rows={3}
                                    placeholder="Notification message"
                                    required
                                    aria-label="Notification message"
                                />
                            </div>
                            <Button
                                type="submit"
                                variant="primary"
                                size="md"
                                fullWidth
                                disabled={submitting || !title.trim() || !message.trim()}
                                isLoading={submitting}
                            >
                                {!submitting && <Send className="w-4 h-4" />}
                                {submitting ? 'Sending...' : 'Send to All Users'}
                            </Button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const NotificationsPage = () => {
    const [activeFilter, setActiveFilter] = useState('All');
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const observerRef = useRef(null);

    const { user } = useSelector((state) => state.auth);
    const isAdmin = user?.role === 'admin';

    const {
        items, loading, unreadCount, hasMore,
        total, markAllLoading, error,
        loadMore, markSingleAsRead, markAllAsRead, refresh,
    } = useNotifications({ limit: 20 });

    const filteredItems = items.filter(n => {
        if (activeFilter === 'Unread') return !n.isRead;
        if (activeFilter === 'Action Required') return n.actionRequired;
        return true;
    });

    const handleLoadMore = useCallback(async () => {
        if (!hasMore || isLoadingMore) return;
        setIsLoadingMore(true);
        await loadMore();
        setIsLoadingMore(false);
    }, [hasMore, isLoadingMore, loadMore]);

    const sentinelRef = useCallback(node => {
        if (loading || isLoadingMore) return;
        observerRef.current?.disconnect();
        if (!node) return;
        observerRef.current = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting && hasMore) handleLoadMore(); },
            { threshold: 0.5 },
        );
        observerRef.current.observe(node);
    }, [loading, isLoadingMore, hasMore, handleLoadMore]);

    const handleSelect = useCallback((notification) => {
        const id = notification._id ?? notification.id;
        if (!notification.isRead) markSingleAsRead(id);
    }, [markSingleAsRead]);

    const grouped = groupByDate(filteredItems);
    const groupKeys = [...grouped.keys()];
    const lastGroup = groupKeys.at(-1);

    let itemIndex = 0;

    return (
        <MainLayout>
            <div className="relative min-h-[80vh] max-w-7xl mx-auto">
                <div className="relative z-10 space-y-6">
                    {/* ── Header (Title + Action Buttons) ── */}
                    <header className="dashboard-header flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                                {isAdmin ? 'Notifications & Broadcasts' : 'Notifications Hub'}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {isAdmin
                                    ? `Monitor system alerts, member broadcasts, and announcements. ${total} total · ${unreadCount} unread.`
                                    : `Track daily meal updates, market logs, and billing receipts. ${total} total · ${unreadCount} unread.`}
                            </p>
                        </div>

                        <div className="dashboard-header-actions flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
                            {unreadCount > 0 && (
                                <Button
                                    variant="primary"
                                    size="md"
                                    onClick={markAllAsRead}
                                    disabled={markAllLoading}
                                    isLoading={markAllLoading}
                                >
                                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                    <span>Mark All Read</span>
                                </Button>
                            )}

                            <Button
                                variant="secondary"
                                size="md"
                                onClick={refresh}
                                disabled={loading}
                                aria-label="Refresh notifications"
                            >
                                <RefreshCw className={cn('w-4 h-4 flex-shrink-0', loading && 'animate-spin')} />
                                <span className="hidden sm:inline">Refresh</span>
                            </Button>
                        </div>
                    </header>

                    {isAdmin && (
                        <AdminComposeCard onSent={refresh} />
                    )}

                    {/* ── Filter Tabs ── */}
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="overflow-x-auto no-scrollbar py-0.5">
                            <div className="segmented-control" role="group" aria-label="Notification filters">
                                {FILTER_TABS.map((tab) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        className="segmented-control-button gap-2 whitespace-nowrap"
                                        aria-pressed={activeFilter === tab}
                                        onClick={() => setActiveFilter(tab)}
                                    >
                                        {tab === 'All' && <HiOutlineBell className="w-4 h-4 shrink-0" aria-hidden="true" />}
                                        {tab === 'Unread' && <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />}
                                        {tab === 'Action Required' && <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                                        <span>{tab}</span>
                                        {tab === 'Unread' && unreadCount > 0 && (
                                            <span className="ml-1 px-1.5 py-0.5 text-[11px] rounded-full bg-primary text-primary-foreground font-bold">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── Notification List ── */}
                    <div className="surface-raised [box-shadow:var(--elevation-1)] overflow-hidden rounded-[var(--radius-surface)]">
                        {loading && items.length === 0 ? (
                            <Skeleton />
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center py-10 md:py-20 px-6 text-center">
                                <div className="w-12 h-12 rounded-full mb-3 bg-danger-bg flex items-center justify-center">
                                    <Bell className="w-5 h-5 text-danger" />
                                </div>
                                <h4 className="text-body font-semibold text-foreground mb-1">
                                    Failed to load
                                </h4>
                                <p className="text-caption text-muted-foreground max-w-[220px] leading-relaxed mb-3">
                                    {error || 'Something went wrong while fetching notifications.'}
                                </p>
                                <Button
                                    variant="neutral"
                                    size="sm"
                                    onClick={refresh}
                                >
                                    <RefreshCw className="w-3 h-3" />
                                    Try again
                                </Button>
                            </div>
                        ) : filteredItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 md:py-20 px-6 text-center">
                                <div className="w-12 h-12 rounded-full mb-3 bg-muted flex items-center justify-center">
                                    <Bell className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <h4 className="text-body font-semibold text-foreground mb-1">
                                    {activeFilter === 'All' ? 'All caught up!' : `No ${activeFilter.toLowerCase()} notifications`}
                                </h4>
                                <p className="text-caption text-muted-foreground max-w-[200px] leading-relaxed">
                                    {activeFilter === 'All'
                                        ? "We'll alert you when something needs attention"
                                        : "Try switching to a different filter"}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {groupKeys.map((groupKey) => (
                                    <div key={groupKey}>
                                        <div className={cn(
                                            'px-4 py-1.5 sticky top-0 z-[1]',
                                            'bg-muted/95',
                                            'backdrop-blur-sm',
                                        )}>
                                            <span className="text-overline font-mono text-muted-foreground">
                                                {groupKey}
                                            </span>
                                        </div>
                                        {grouped.get(groupKey).map((notif, idx) => {
                                            const notifId = notif._id ?? notif.id;
                                            const isLast = groupKey === lastGroup && idx === grouped.get(groupKey).length - 1;
                                            const delay = itemIndex++;
                                            return (
                                                <motion.div
                                                    key={notifId}
                                                    custom={delay}
                                                    initial={{ opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: delay * 0.03, type: 'spring', stiffness: 400, damping: 28 }}
                                                    ref={isLast ? sentinelRef : null}
                                                    className={idx > 0 ? 'border-t border-[color:var(--border-subtle)]' : undefined}
                                                >
                                                    <NotificationItem notification={notif} onSelect={handleSelect} expanded />
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                ))}
                                {isLoadingMore && (
                                    <div className="flex items-center justify-center gap-2 py-5">
                                        <Spinner size="sm" color="current" className="text-primary" />
                                        <span className="text-caption text-muted-foreground">Loading more&hellip;</span>
                                    </div>
                                )}
                                {!hasMore && items.length >= 20 && (
                                    <p className="py-6 text-center text-caption text-muted-foreground">
                                        &mdash; {total} notifications total &mdash;
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
};

export default NotificationsPage;
