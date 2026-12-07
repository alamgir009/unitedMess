import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { HiOutlineChevronDown, HiOutlineMagnifyingGlass, HiOutlineCheck, HiOutlineUser } from 'react-icons/hi2';
import Avatar from '../Avatar/Avatar.jsx';
import Input from '../primitives/Input';
import { cn } from '@/core/utils/helpers/string.helper';
import '../RecordForm/record-form.css';

const accentMap = {
    indigo: {
        ring:         'focus-visible:border-[var(--input-border-focus)]',
        selected:     'bg-[var(--tint-bg)]',
        checkbox:     'border-[color:var(--brand)] bg-[var(--brand)]',
        text:         'text-[var(--tint-text)] hover:bg-[var(--tint-bg)]',
        badge:        'bg-[var(--tint-bg)] text-[var(--tint-text)]',
        checkIcon:    'text-[var(--text-on-brand)]',
    },
    emerald: {
        ring:         'focus-visible:border-[var(--success)]',
        selected:     'bg-[var(--success-bg)]',
        checkbox:     'border-[color:var(--success)] bg-[var(--success)]',
        text:         'text-[var(--success-text)] hover:bg-[var(--success-bg)]',
        badge:        'bg-[var(--success-bg)] text-[var(--success-text)]',
        checkIcon:    'text-[var(--text-on-brand)]',
    },
    primary: {
        ring:         'focus-visible:border-[var(--input-border-focus)]',
        selected:     'bg-[var(--tint-bg)]',
        checkbox:     'border-[color:var(--brand)] bg-[var(--brand)]',
        text:         'text-[var(--tint-text)] hover:bg-[var(--tint-bg)]',
        badge:        'bg-[var(--tint-bg)] text-[var(--tint-text)]',
        checkIcon:    'text-[var(--text-on-brand)]',
    },
    slate: {
        ring:         'focus-visible:border-[var(--border-strong)]',
        selected:     'bg-[var(--bg-muted)]',
        checkbox:     'border-[color:var(--neutral)] bg-[var(--neutral)]',
        text:         'text-[var(--neutral-text)] hover:bg-[var(--bg-muted)]',
        badge:        'bg-[var(--neutral-bg)] text-[var(--neutral-text)]',
        checkIcon:    'text-[var(--text-on-brand)]',
    },
};

const inputBase =
    'w-full box-border min-h-[var(--control-height-md)] px-3 py-1.5 rounded-[var(--radius-md)] border border-[var(--input-border)] ' +
    'bg-[var(--input-bg)] ' +
    'focus-visible:border-[var(--input-border-focus)] transition-colors duration-150 ' +
    'text-[16px] sm:text-sm sm:leading-5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] ' +
    'shadow-[var(--inset-inner)] [@media(hover:hover)]:hover:border-[var(--input-border-hover)]';

const MemberSelect = ({
    users = [],
    value = [],
    onChange,
    loading = false,
    disabled = false,
    variant = 'default',
    placeholder = 'Select members…',
    accentColor = 'primary',
    filterUser,
}) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);
    const triggerRef = useRef(null);
    const searchRef = useRef(null);

    const ac = accentMap[accentColor] || accentMap.primary;

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    useEffect(() => {
        if (open) {
            const timer = setTimeout(() => searchRef.current?.focus(), 80);
            return () => clearTimeout(timer);
        }
        setSearch('');
    }, [open]);

    const visibleUsers = useMemo(() =>
        users.filter(u => u.userStatus === 'approved' && u.isActive !== false),
        [users]
    );

    const filtered = useMemo(() => {
        if (!search.trim()) return visibleUsers;
        const q = search.toLowerCase().trim();
        return visibleUsers.filter(u =>
            u.name?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q)
        );
    }, [visibleUsers, search]);

    const isUserBlocked = useCallback(
        (u) => (typeof filterUser === 'function' ? filterUser(u) : false),
        [filterUser]
    );

    const selectedCount = value.length;
    const allFilteredSelected = filtered.length > 0 &&
        filtered.every(u => isUserBlocked(u) || value.includes(u._id));

    const toggle = (userId) => {
        if (disabled) return;
        const user = users.find(u => u._id === userId);
        if (!user || isUserBlocked(user)) return;
        onChange(
            value.includes(userId)
                ? value.filter(id => id !== userId)
                : [...value, userId]
        );
    };

    const selectAll = () => {
        if (disabled) return;
        const selectable = filtered.filter(u => !isUserBlocked(u) && !value.includes(u._id));
        if (selectable.length === 0) return;
        onChange([...value, ...selectable.map(u => u._id)]);
    };

    const clearAll = () => {
        if (disabled) return;
        onChange([]);
    };

    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Escape' && open) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
            triggerRef.current?.focus();
        }
    }, [open]);

    return (
        <div ref={ref} onKeyDown={handleKeyDown} className="relative w-full">
            <button
                ref={triggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => !disabled && setOpen(o => !o)}
                className={cn(
                    variant === 'record' ? 'record-field' : cn(inputBase, ac.ring),
                    'flex items-center justify-between gap-2 text-left',
                    open && 'border-[color:var(--input-border-focus)]',
                    disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
                )}
            >
                <span className="flex items-center gap-2 truncate">
                    {selectedCount === 1 ? (
                        <>
                            <Avatar
                                name={users.find(u => value.includes(u._id))?.name || ''}
                                size="xs"
                            />
                            <span className="truncate text-sm font-medium">
                                {users.find(u => value.includes(u._id))?.name || '1 member selected'}
                            </span>
                        </>
                    ) : (
                        <>
                            <HiOutlineUser className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
                            <span className="truncate text-sm">
                                {selectedCount === 0
                                    ? placeholder
                                    : `${selectedCount} members selected`
                                }
                            </span>
                        </>
                    )}
                </span>
                <span className="flex items-center gap-2">
                    {selectedCount > 0 && (
                        <span className={cn('flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold leading-none tabular-nums', ac.badge)}>
                            {selectedCount}
                        </span>
                    )}
                    {!disabled && (
                        <HiOutlineChevronDown
                            className={cn('w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200', open && 'rotate-180')}
                        />
                    )}
                </span>
            </button>

            {open && !disabled && (
                <div
                    className={cn(
                        'absolute z-dropdown top-full mt-1.5 w-full overflow-hidden animate-fade-up-fast',
                        variant === 'record'
                            ? 'record-field-menu'
                            : 'rounded-[var(--radius-lg)] bg-popover text-popover-foreground border border-[color:var(--popover-border)] shadow-elevation-3',
                    )}
                >
                    {/* Search + Batch actions header */}
                    <div className="p-2 pb-1.5 border-b border-[color:var(--border-subtle)] space-y-1.5">
                        <Input
                            ref={searchRef}
                            type="text"
                            size="sm"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search members…"
                            variant={variant === 'record' ? 'record' : 'filled'}
                            className={variant === 'record' ? '' : 'border-[color:var(--border-default)] focus-visible:border-[color:var(--input-border-focus)]'}
                            leftIcon={<HiOutlineMagnifyingGlass className="w-4 h-4 text-[var(--text-muted)]" />}
                            clearable={!!search}
                            onClear={() => setSearch('')}
                            aria-label="Search members"
                        />

                        {filtered.length > 0 && (
                            <div className="flex items-center justify-between px-0.5">
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={selectAll}
                                        disabled={allFilteredSelected || filtered.every(u => isUserBlocked(u))}
                                        className={cn(
                                            'text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-[var(--radius-xs)] transition-colors duration-150',
                                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]',
                                            'disabled:opacity-35 disabled:cursor-not-allowed',
                                            ac.text,
                                        )}
                                    >
                                        Select All
                                    </button>
                                    <span className="text-[color:var(--border-strong)] select-none" aria-hidden="true">|</span>
                                    <button
                                        type="button"
                                        onClick={clearAll}
                                        disabled={selectedCount === 0}
                                        className={cn(
                                            'text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-[var(--radius-xs)] transition-colors duration-150',
                                            'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-hover-fill)]',
                                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]',
                                            'disabled:opacity-35 disabled:cursor-not-allowed',
                                        )}
                                    >
                                        Clear All
                                    </button>
                                </div>
                                <span className="text-[11px] font-medium text-[var(--text-tertiary)] tabular-nums pr-1">
                                    {selectedCount}/{visibleUsers.length}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Loading shimmer */}
                    {loading ? (
                        <div className="p-3 space-y-2">
                            {[1, 2, 3].map(n => (
                                <div key={n} className="flex items-center gap-3 animate-pulse">
                                    <div className="w-4 h-4 rounded-[var(--radius-xs)] bg-[var(--bg-muted)]" />
                                    <div className="w-6 h-6 rounded-full bg-[var(--bg-muted)]" />
                                    <div className="flex-1 space-y-1">
                                        <div className="h-3 w-28 bg-[var(--bg-muted)] rounded" />
                                        <div className="h-2.5 w-36 bg-[var(--bg-subtle)] rounded" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="px-4 py-6 text-center text-[var(--text-muted)] text-sm">
                            {search ? 'No members match your search' : 'No members available'}
                        </div>
                    ) : (
                        /* Member list */
                        <div
                            role="listbox"
                            aria-label="Members"
                            aria-multiselectable="true"
                            className="max-h-[248px] overflow-y-auto overscroll-contain p-1.5 space-y-1 custom-scrollbar"
                        >
                            {filtered.map(u => {
                                const blocked = isUserBlocked(u);
                                const selected = value.includes(u._id);
                                return (
                                    <button
                                        key={u._id}
                                        type="button"
                                        role="option"
                                        aria-selected={selected}
                                        onClick={() => toggle(u._id)}
                                        disabled={blocked}
                                        className={cn(
                                            'w-full min-h-[var(--control-height-md)] flex items-center gap-2.5 px-2.5 py-2 rounded-[var(--radius-md)] text-sm transition-colors duration-100',
                                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus)]',
                                            blocked
                                                ? 'bg-[var(--success-bg)] text-[var(--success-text)] cursor-not-allowed'
                                                : selected
                                                    ? cn(ac.selected, 'font-medium')
                                                    : 'hover:bg-[var(--btn-ghost-hover-fill)] text-[var(--text-primary)]',
                                        )}
                                    >
                                        {/* Checkbox */}
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'relative flex items-center justify-center w-4 h-4 shrink-0 rounded-[var(--radius-xs)] border-[1.5px] transition-colors duration-100',
                                                blocked
                                                    ? 'border-[color:var(--success)] bg-[var(--success)]'
                                                    : selected
                                                        ? ac.checkbox
                                                        : 'border-[color:var(--input-border)] bg-[var(--input-bg)]',
                                            )}
                                        >
                                            {(blocked || selected) && (
                                                <HiOutlineCheck className={cn('w-3 h-3', blocked ? 'text-[var(--text-on-brand)]' : ac.checkIcon)} strokeWidth={3} />
                                            )}
                                        </span>

                                        {/* Avatar */}
                                        <Avatar name={u.name} size="xs" />

                                        {/* Name + Email */}
                                        <span className="flex-1 min-w-0 text-left">
                                            <span className="block truncate text-[13px] font-medium leading-snug text-[var(--text-primary)]">
                                                {u.name}
                                            </span>
                                            <span className="block truncate text-[11px] text-[var(--text-muted)] leading-snug">
                                                {u.email || ''}
                                            </span>
                                        </span>

                                        {/* Blocked badge */}
                                        {blocked && (
                                            <span className="flex items-center gap-1 shrink-0 text-[11px] font-semibold text-[var(--success-text)]">
                                                <HiOutlineCheck className="w-3.5 h-3.5" />
                                                All paid
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

MemberSelect.displayName = 'MemberSelect';
export default MemberSelect;
