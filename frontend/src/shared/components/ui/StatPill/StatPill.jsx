import React from 'react';
import { cn } from '@/core/utils/helpers/string.helper';

const StatPill = React.memo(({ icon: Icon, label, value, color, trend, compact, sublabel, wrapLabel = false, className }) => (
  <div
    className={cn(
      'flex items-start justify-between gap-2.5 rounded-lg border border-border',
      'surface-elevated text-card-foreground',
      'shadow-sm depth-top overflow-hidden min-w-0 h-full',
      'min-h-[72px] sm:min-h-[80px]',
      'transition-all duration-[var(--duration-base)] ease-out',
      'transform-gpu hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md',
      'motion-reduce:hover:translate-y-0',
      compact ? 'px-2.5 py-2' : 'px-3.5 py-3 sm:px-4 sm:py-3.5',
      className,
    )}
  >
    <div className="min-w-0 flex-1">
      <p
        className={cn(
          'font-semibold uppercase tracking-wider text-muted-foreground leading-snug mb-0.5',
          wrapLabel ? 'line-clamp-2' : 'line-clamp-2 sm:line-clamp-1',
          compact ? 'text-[10px]' : 'text-xs',
        )}
        title={typeof label === 'string' ? label : undefined}
      >
        {label}
      </p>
      <div className="flex items-center gap-2">
        <p className={cn(
          'font-bold tracking-tight text-foreground leading-none tabular-nums truncate',
          compact ? 'text-base' : 'text-lg sm:text-xl',
        )}>
          {value}
        </p>
        {trend && (
          <span className={cn(
            'text-xs font-semibold flex items-center gap-0.5',
            trend.direction === 'up' ? 'text-profit' : trend.direction === 'down' ? 'text-loss' : 'text-neutral',
          )}>
            {trend.direction === 'up' ? '▲' : trend.direction === 'down' ? '▼' : '―'}
            {trend.value}
          </span>
        )}
      </div>
      {sublabel && (
        <p className="text-xs text-muted-foreground truncate mt-0.5">{sublabel}</p>
      )}
    </div>

    <div className={cn(
      'flex-shrink-0 flex items-center justify-center transition-colors duration-[var(--duration-base)]',
      compact ? 'p-1.5 rounded-md' : 'rounded-lg p-1.5 sm:p-2.5 md:p-3',
      color,
    )}>
      <Icon className={cn(compact ? 'w-3.5 h-3.5' : 'h-4 w-4 sm:h-5 sm:w-5')} aria-hidden="true" />
    </div>
  </div>
));

StatPill.displayName = 'StatPill';

export default StatPill;
