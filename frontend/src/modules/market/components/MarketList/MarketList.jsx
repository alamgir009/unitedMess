import React from 'react';
import {
    HiOutlineCalendarDays,
    HiOutlineCurrencyRupee,
    HiOutlineShoppingCart,
    HiOutlinePencilSquare,
    HiOutlineTrash,
    HiOutlineUser,
    HiOutlineShoppingBag,
} from 'react-icons/hi2';
import { Button } from '@/shared/components/ui';
import {
    RecordCardFooter,
    RecordCardHeader,
    RecordCardShell,
    RecordEmptyState,
    RecordMemberStrip,
    RecordRemarks,
    RecordRowShell,
} from '@/shared/components/ui/RecordCard/RecordCard';
import { fmt } from '@/core/utils/helpers/currency.helper';
import { formatSmartDateTime } from '@/core/utils/helpers/date.helper';

const amountTone = (amount) => {
    const val = Number(amount) || 0;
    if (val >= 1000) return 'text-danger-text';
    if (val >= 500) return 'text-warning-text';
    return 'text-success-text';
};

/* MARKET CARD -- grid view */
const MarketCard = React.memo(React.forwardRef(({ market, onEdit, onDelete, isAdmin }, ref) => {
    const date = formatSmartDateTime(market.date, market.createdAt);
    const amount = Number.isFinite(Number(market.amount)) ? Number(market.amount) : 0;
    const formattedAmount = fmt(amount);
    const amtColor = amountTone(amount);

    return (
        <RecordCardShell ref={ref}>
            <RecordCardHeader
                left={
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-success-bg text-success-text ring-1 ring-success-border">
                        <HiOutlineShoppingBag className="w-3 h-3 shrink-0" aria-hidden="true" />
                        Market
                    </span>
                }
                date={date}
            />

            <div className="flex items-center gap-2 px-4 mt-3 flex-wrap">
                <div className="inline-flex items-baseline gap-0.5 px-2.5 py-1 rounded-[var(--radius-md)] bg-[var(--bg-muted)] ring-1 ring-[var(--border-subtle)]">
                    <span className={`text-sm font-bold ${amtColor}`}>₹</span>
                    <span className={`text-lg font-bold tabular-nums leading-none ${amtColor}`}>
                        {formattedAmount}
                    </span>
                </div>
            </div>

            {isAdmin && <RecordMemberStrip user={market.user} />}

            {market.items && (
                <div className="flex items-start gap-1.5 mx-4 mt-3 min-w-0">
                    <HiOutlineShoppingCart className="w-3.5 h-3.5 mt-0.5 text-muted-foreground shrink-0" aria-hidden="true" />
                    <p className="text-xs font-medium text-foreground leading-relaxed line-clamp-2 break-words">
                        {market.items}
                    </p>
                </div>
            )}

            <RecordRemarks remarks={market.description} />

            <RecordCardFooter>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEdit(market)}
                    className="flex-1 min-w-[76px]"
                >
                    <HiOutlinePencilSquare className="w-4 h-4" aria-hidden="true" />
                    Edit
                </Button>
                <Button
                    variant="danger"
                    size="sm"
                    iconOnly
                    onClick={() => onDelete(market)}
                    aria-label="Delete market entry"
                >
                    <HiOutlineTrash className="w-4 h-4" aria-hidden="true" />
                </Button>
            </RecordCardFooter>
        </RecordCardShell>
    );
}));
MarketCard.displayName = 'MarketCard';

/* MARKET ROW -- list view */
const MarketRow = React.memo(React.forwardRef(({ market, onEdit, onDelete, isAdmin }, ref) => {
    const date = formatSmartDateTime(market.date, market.createdAt);
    const amount = Number.isFinite(Number(market.amount)) ? Number(market.amount) : 0;
    const formattedAmount = fmt(amount);
    const amtColor = amountTone(amount);

    return (
        <RecordRowShell
            ref={ref}
            iconClassName="bg-success-bg text-success-text ring-1 ring-success-border"
            icon={<HiOutlineShoppingBag className="w-4 h-4" aria-hidden="true" />}
            body={
                <>
                    {isAdmin && market.user && (
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                            <span className="inline-flex items-center gap-1 min-w-0">
                                <HiOutlineUser className="w-3 h-3 text-muted-foreground shrink-0" aria-hidden="true" />
                                <span className="text-xs font-semibold text-foreground truncate">{market.user.name}</span>
                            </span>
                            {market.user.email && (
                                <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                                    {market.user.email}
                                </span>
                            )}
                        </div>
                    )}
                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                        <span className="inline-flex items-center gap-1">
                            <HiOutlineCalendarDays className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                            <span className="font-medium text-foreground">{date.primary}</span>
                            {date.secondary && (
                                <span className="text-muted-foreground hidden sm:inline">· {date.secondary}</span>
                            )}
                        </span>
                        <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5">
                            <HiOutlineCurrencyRupee className={`w-3.5 h-3.5 shrink-0 ${amtColor}`} aria-hidden="true" />
                            <span className={`font-bold tabular-nums ${amtColor}`}>
                                ₹{formattedAmount}
                            </span>
                        </span>
                        {market.items && (
                            <>
                                <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 min-w-0">
                                    <HiOutlineShoppingCart className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                                    <span className="text-foreground truncate max-w-[140px] sm:max-w-[220px]">{market.items}</span>
                                </span>
                            </>
                        )}
                        {market.description && (
                            <>
                                <span className="text-muted-foreground/40 hidden sm:inline" aria-hidden="true">·</span>
                                <span className="hidden sm:inline italic text-muted-foreground truncate max-w-[160px]">
                                    &ldquo;{market.description}&rdquo;
                                </span>
                            </>
                        )}
                    </div>
                </>
            }
            trailingBadge={
                <span className={`hidden md:inline-flex items-center text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full shrink-0 bg-success-bg ring-1 ring-success-border ${amtColor}`}>
                    ₹{formattedAmount}
                </span>
            }
            actions={
                <>
                    <Button
                        variant="ghost"
                        size="sm"
                        iconOnly
                        onClick={() => onEdit(market)}
                        title="Edit market entry"
                        aria-label="Edit market entry"
                    >
                        <HiOutlinePencilSquare className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    <Button
                        variant="danger"
                        size="sm"
                        iconOnly
                        onClick={() => onDelete(market)}
                        title="Delete market entry"
                        aria-label="Delete market entry"
                    >
                        <HiOutlineTrash className="w-4 h-4" aria-hidden="true" />
                    </Button>
                </>
            }
        />
    );
}));
MarketRow.displayName = 'MarketRow';

/* MAIN EXPORT */
const MarketList = React.memo(({ markets = [], onEdit, onDelete, isAdmin = false, viewMode = 'grid' }) => {
    if (markets.length === 0) {
        return (
            <RecordEmptyState
                icon={HiOutlineShoppingBag}
                title="No market entries found"
                description="Adjust your filters or add a new market entry."
            />
        );
    }

    if (viewMode === 'list') {
        return (
            <div className="flex flex-col gap-2.5">
                {markets.map((market) => (
                    <MarketRow
                        key={market._id}
                        market={market}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        isAdmin={isAdmin}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {markets.map((market) => (
                <MarketCard
                    key={market._id}
                    market={market}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isAdmin={isAdmin}
                />
            ))}
        </div>
    );
});
MarketList.displayName = 'MarketList';

export default MarketList;
