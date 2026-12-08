import { cn } from '@/core/utils/helpers/string.helper';

const variants = {
  default: 'bg-muted text-secondary-foreground border border-border',
  primary: 'bg-tint text-tint-text border border-primary/20',
  secondary: 'bg-secondary text-secondary-foreground border border-border',
  success: 'bg-success-bg text-success-text border border-success-border',
  warning: 'bg-warning-bg text-warning-text border border-warning-border',
  error: 'bg-danger-bg text-danger-text border border-danger-border',
  info: 'bg-info-bg text-info-text border border-info-border',
  outline: 'bg-card text-foreground border border-border',
  profit: 'bg-profit-bg text-profit-text border border-success-border',
  loss: 'bg-loss-bg text-loss-text border border-danger-border',
};

const dotColors = {
  default: 'bg-muted-foreground',
  primary: 'bg-primary',
  secondary: 'bg-secondary-foreground',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-danger',
  info: 'bg-info',
  outline: 'bg-foreground',
  profit: 'bg-profit',
  loss: 'bg-loss',
};

const sizes = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1.5',
};

const Badge = ({
  variant = 'default',
  size = 'md',
  className = '',
  children,
  dot = false,
  onClick,
  ...props
}) => {
  const isClickable = !!onClick;

  return (
    <span
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={onClick}
      onKeyDown={isClickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.(e); } : undefined}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium forced-colors:border forced-colors:border-[color:CanvasText]',
        variants[variant] || variants.default,
        sizes[size],
        isClickable && 'cursor-pointer hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn('inline-block w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant] || dotColors.default)}
        />
      )}
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';
export default Badge;
