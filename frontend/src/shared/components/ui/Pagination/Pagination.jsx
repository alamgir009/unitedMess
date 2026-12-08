import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import Select from '../primitives/Select';
import Button from '../Button/Button';

const Pagination = ({ pagination, onPageChange, onLimitChange }) => {
  if (!pagination) return null;

  const { page, limit, total, pages, hasNext, hasPrev, isAll } = pagination;

  if (total === 0) return null;

  const limitOptions = [10, 20, 50, 'all'];

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisible = 5;

    if (pages <= maxVisible) {
      for (let i = 1; i <= pages; i++) pageNumbers.push(i);
    } else {
      pageNumbers.push(1);
      let start = Math.max(2, page - 1);
      let end = Math.min(pages - 1, page + 1);

      if (page <= 3) {
        start = 2;
        end = 4;
      }
      if (page >= pages - 2) {
        start = pages - 3;
        end = pages - 1;
      }

      if (start > 2) pageNumbers.push('...');
      for (let i = start; i <= end; i++) pageNumbers.push(i);
      if (end < pages - 1) pageNumbers.push('...');
      pageNumbers.push(pages);
    }
    return pageNumbers;
  };

  const rangeLabel = isAll
    ? `All ${total}`
    : `${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total}`;

  return (
    <nav aria-label="Pagination" className="mt-6 space-y-2.5">

      {/* ═══════════ MOBILE: single compact row ═══════════ */}
      <div className="sm:hidden flex items-center gap-2 rounded-xl bg-card border border-border depth-top px-3 py-2.5">
        {/* Prev */}
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrev}
          aria-label="Previous page"
          className="text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        {/* Center: range + page indicator */}
        <div className="flex-1 flex items-center justify-center gap-1.5 min-w-0">
          <span className="text-xs font-medium text-muted-foreground tabular-nums truncate select-none">
            {rangeLabel}
          </span>
          {!isAll && (
            <>
              <span className="text-muted-foreground/30 text-xs select-none">&middot;</span>
              <span className="text-xs font-bold text-foreground tabular-nums select-none">
                {page}<span className="text-muted-foreground/50 font-medium">/{pages}</span>
              </span>
            </>
          )}
        </div>

        {/* Next */}
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
          aria-label="Next page"
          className="text-muted-foreground hover:text-foreground"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Mobile: rows per page — compact inline */}
      <div className="sm:hidden flex items-center justify-center gap-2">
        <span className="text-xs font-medium text-muted-foreground select-none">Rows</span>
        <div className="w-20">
          <Select
            size="sm"
            value={isAll ? 'all' : limit}
            onChange={(e) => onLimitChange(e.target.value)}
            aria-label="Rows per page"
          >
            {limitOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'all' ? 'All' : opt}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* ═══════════ DESKTOP: full layout (unchanged) ═══════════ */}
      <div className="hidden sm:flex items-center justify-between gap-4 py-3 px-5 rounded-xl bg-card border border-border depth-top">
        {/* Left: Rows per page */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-muted-foreground select-none">Rows per page</span>
          <div className="w-24">
            <Select
              size="sm"
              value={isAll ? 'all' : limit}
              onChange={(e) => onLimitChange(e.target.value)}
              aria-label="Rows per page"
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? 'All' : opt}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Center: Range info */}
        <span className="text-xs font-medium text-muted-foreground tabular-nums select-none">
          {rangeLabel}
        </span>

        {/* Right: Page navigation */}
        {!isAll && (
          <div className="flex items-center gap-1.5">
            {/* First page */}
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => onPageChange(1)}
              disabled={!hasPrev}
              aria-label="First page"
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>

            {/* Previous */}
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => onPageChange(page - 1)}
              disabled={!hasPrev}
              aria-label="Previous page"
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            {/* Page numbers */}
            <div className="flex items-center gap-1" aria-label={`Page ${page} of ${pages}`}>
              {getPageNumbers().map((num, i) =>
                num === '...' ? (
                  <span key={`ellipsis-${i}`} className="px-1 text-muted-foreground/40 text-xs select-none">
                    &hellip;
                  </span>
                ) : (
                  <Button
                    key={num}
                    variant={num === page ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => onPageChange(num)}
                    aria-label={`Go to page ${num}`}
                    aria-current={num === page ? 'page' : undefined}
                    className={
                      num === page
                        ? 'min-w-[32px] px-2 [outline:var(--focus-width)_solid_var(--focus)] outline-offset-0 focus-visible:outline-offset-2'
                        : 'min-w-[32px] px-2 text-muted-foreground hover:text-foreground'
                    }
                  >
                    {num}
                  </Button>
                )
              )}
            </div>

            {/* Next */}
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => onPageChange(page + 1)}
              disabled={!hasNext}
              aria-label="Next page"
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            {/* Last page */}
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => onPageChange(pages)}
              disabled={!hasNext}
              aria-label="Last page"
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
};

Pagination.displayName = 'Pagination';
export default Pagination;
