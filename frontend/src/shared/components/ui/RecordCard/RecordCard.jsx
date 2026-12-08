import React from 'react';
import { ChevronDown, Mail, MessageSquareText, User } from 'lucide-react';
import { cn, getInitials } from '@/core/utils/helpers/string.helper';

const AVATAR_TONES = [
    'bg-tint text-tint-text ring-1 ring-primary/20',
    'bg-success-bg text-success-text ring-1 ring-success-border',
    'bg-info-bg text-info-text ring-1 ring-info-border',
    'bg-refund-bg text-refund-text ring-1 ring-refund-border',
    'bg-warning-bg text-warning-text ring-1 ring-warning-border',
    'bg-danger-bg text-danger-text ring-1 ring-danger-border',
];

function getMemberToneClass(id = '') {
    const str = String(id || '');
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export const RecordCardShell = React.memo(React.forwardRef(({
    selected = false,
    onClick,
    className = '',
    children,
}, ref) => (
    <article
        ref={ref}
        onClick={onClick}
        className={cn(
            'group relative flex flex-col h-full min-w-0 rounded-[var(--radius-surface)] bg-card text-card-foreground border overflow-hidden',
            '[box-shadow:var(--elevation-1)] hover:[box-shadow:var(--elevation-2)]',
            'transition-[box-shadow,border-color] duration-[var(--duration-fast)] ease-out motion-reduce:transition-none contain-content',
            selected
                ? 'border-[var(--brand)] [outline:var(--focus-width)_solid_var(--focus)] outline-offset-0'
                : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]',
            className,
        )}
    >
        {children}
    </article>
)));
RecordCardShell.displayName = 'RecordCardShell';

export const RecordCardHeader = React.memo(({ left, date, className = '' }) => (
    <div className={cn('flex items-start justify-between gap-2 px-4 pt-4 min-w-0', className)}>
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
            {left}
        </div>
        {date && (
            <div className="text-right shrink-0 tabular-nums">
                <p className="text-xs font-semibold leading-5 text-foreground">{date.primary}</p>
                {date.secondary && (
                    <p className="text-[11px] leading-tight text-muted-foreground mt-0.5">{date.secondary}</p>
                )}
            </div>
        )}
    </div>
));
RecordCardHeader.displayName = 'RecordCardHeader';

export const RecordMemberStrip = React.memo(({ user, className = '' }) => {
    if (!user) return null;
    return (
        <div
            className={cn(
                'mx-4 mt-3 rounded-[var(--radius-md)] bg-[var(--bg-muted)] border border-[var(--border-subtle)] px-3 py-2 flex flex-col gap-1 min-w-0',
                className,
            )}
        >
            <div className="flex items-center gap-1.5 min-w-0">
                <User className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-foreground truncate">{user.name || 'Unknown Member'}</span>
            </div>
            {user.email && (
                <div className="flex items-center gap-1.5 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                    <span className="text-[11px] text-muted-foreground truncate">{user.email}</span>
                </div>
            )}
        </div>
    );
});
RecordMemberStrip.displayName = 'RecordMemberStrip';

export const RecordRemarks = React.memo(({ remarks, className = '' }) => {
    if (!remarks) return null;
    return (
        <div className={cn('flex items-start gap-1.5 mx-4 mt-3 min-w-0', className)}>
            <MessageSquareText className="w-3.5 h-3.5 mt-0.5 text-muted-foreground shrink-0" aria-hidden="true" />
            <p className="text-xs italic text-muted-foreground leading-relaxed line-clamp-2 break-words">
                &ldquo;{remarks}&rdquo;
            </p>
        </div>
    );
});
RecordRemarks.displayName = 'RecordRemarks';

export const RecordCardFooter = React.memo(({ children, className = '' }) => (
    <div className="mt-auto pt-3">
        <div className="mx-4 h-px bg-[var(--border-subtle)]" />
        <div className={cn('flex flex-wrap sm:flex-nowrap items-center gap-2 px-4 py-3 min-h-[56px]', className)}>
            {children}
        </div>
    </div>
));
RecordCardFooter.displayName = 'RecordCardFooter';

export const RecordRowShell = React.memo(React.forwardRef(({
    selected = false,
    leading,
    icon,
    iconClassName = '',
    body,
    trailingBadge,
    actions,
    className = '',
}, ref) => (
    <div
        ref={ref}
        className={cn(
            'group relative flex items-center gap-3 px-3.5 py-3 rounded-[var(--radius-lg)] bg-card text-card-foreground border',
            '[box-shadow:var(--elevation-1)] hover:bg-[var(--bg-raised)]',
            'transition-[box-shadow,border-color,background-color] duration-[var(--duration-fast)] ease-out motion-reduce:transition-none',
            'overflow-hidden min-w-0 contain-content',
            selected
                ? 'border-[var(--brand)] [outline:var(--focus-width)_solid_var(--focus)] outline-offset-0'
                : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]',
            className,
        )}
    >
        {leading}
        <div className={cn('shrink-0 w-9 h-9 rounded-[var(--radius-md)] flex items-center justify-center', iconClassName)}>
            {icon}
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-1">
            {body}
        </div>
        {trailingBadge}
        <div className="flex items-center gap-1.5 shrink-0 pl-1 opacity-100 md:opacity-80 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity duration-[var(--duration-fast)] motion-reduce:transition-none">
            {actions}
        </div>
    </div>
)));
RecordRowShell.displayName = 'RecordRowShell';

export const AdminMemberAccordion = React.memo(({
    member,
    summary,
    dateRange,
    isExpanded,
    onToggle,
    ariaLabel,
    emptyIcon: EmptyIcon,
    emptyText,
    hasItems = true,
    children,
}) => {
    const toneClass = getMemberToneClass(member?._id);
    const initials = getInitials(member?.name);

    return (
        <div className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-card text-card-foreground overflow-hidden [box-shadow:var(--elevation-1)] transition-[box-shadow,border-color] duration-[var(--duration-fast)] motion-reduce:transition-none">
            <button
                type="button"
                onClick={() => onToggle(member?._id)}
                className="w-full px-4 py-3.5 sm:px-5 sm:py-4 flex items-center gap-3 text-left group hover:bg-[var(--bg-raised)] transition-colors duration-[var(--duration-fast)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                aria-expanded={isExpanded}
                aria-label={ariaLabel}
            >
                <div
                    className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 select-none',
                        toneClass,
                    )}
                    aria-hidden="true"
                >
                    {initials}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span className="text-sm font-semibold text-foreground truncate">
                            {member?.name || 'Unknown Member'}
                        </span>
                        {member?.email && (
                            <span className="hidden sm:inline text-xs text-muted-foreground truncate">
                                {member.email}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-xs text-muted-foreground flex-wrap">
                        {summary}
                        {dateRange && (
                            <>
                                <span className="text-muted-foreground/40 hidden sm:inline" aria-hidden="true">·</span>
                                <span className="hidden sm:inline text-muted-foreground tabular-nums">{dateRange}</span>
                            </>
                        )}
                    </div>
                </div>

                <ChevronDown
                    aria-hidden="true"
                    className={cn(
                        'w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground shrink-0',
                        'transition-transform duration-[var(--duration-base)] ease-out motion-reduce:transition-none',
                        isExpanded && 'rotate-180',
                    )}
                />
            </button>

            <div
                inert={isExpanded ? undefined : ''}
                aria-hidden={!isExpanded || undefined}
                className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-[var(--duration-base)] ease-out motion-reduce:transition-none',
                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                )}
            >
                <div className="overflow-hidden">
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                        <div className="pt-3 border-t border-[var(--border-subtle)]">
                            {hasItems ? children : (
                                <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
                                    {EmptyIcon && <EmptyIcon className="w-4 h-4 shrink-0" aria-hidden="true" />}
                                    <span>{emptyText}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});
AdminMemberAccordion.displayName = 'AdminMemberAccordion';

export const RecordGroupSkeleton = React.memo(({ count = 5 }) => (
    <div className="space-y-2.5" role="status" aria-label="Loading records">
        <span className="sr-only">Loading records…</span>
        {Array.from({ length: count }, (_, idx) => (
            <div
                key={idx}
                className="rounded-[var(--radius-surface)] border border-[var(--border-subtle)] bg-card animate-pulse motion-reduce:animate-none [box-shadow:var(--elevation-1)]"
            >
                <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5 sm:py-4">
                    <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
                    <div className="flex-1 min-w-0 space-y-2">
                        <div className="h-4 w-36 bg-muted rounded" />
                        <div className="h-3 w-52 max-w-full bg-muted/70 rounded" />
                    </div>
                    <div className="h-4 w-16 bg-muted/70 rounded shrink-0" />
                </div>
            </div>
        ))}
    </div>
));
RecordGroupSkeleton.displayName = 'RecordGroupSkeleton';

export const RecordEmptyState = React.memo(({ icon: Icon, title, description }) => (
    <div className="col-span-full flex flex-col items-center gap-3 py-16 select-none">
        <div className="w-12 h-12 rounded-[var(--radius-lg)] bg-[var(--bg-muted)] border border-[var(--border-subtle)] flex items-center justify-center">
            {Icon && <Icon className="w-5 h-5 text-muted-foreground" aria-hidden="true" />}
        </div>
        <div className="text-center">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[240px] mx-auto leading-relaxed">
                {description}
            </p>
        </div>
    </div>
));
RecordEmptyState.displayName = 'RecordEmptyState';
