import { cn } from '@/core/utils/helpers/string.helper';

const variants = {
  default: 'bg-muted text-muted-foreground',
  primary: 'bg-primary/10 text-[var(--brand-hover)]',
  secondary: 'bg-secondary text-secondary-foreground',
  success: 'bg-success-bg text-success-text',
  warning: 'bg-warning-bg text-warning-text',
  error: 'bg-danger-bg text-danger-text',
  info: 'bg-info-bg text-info-text',
  glass: 'bg-card text-foreground',
  outline: 'bg-muted text-foreground',
  profit: 'bg-profit-bg text-profit-text',
  loss: 'bg-loss-bg text-loss-text',
};

const dotColors = {
  default: 'bg-muted-foreground',
  primary: 'bg-primary',
  secondary: 'bg-secondary-foreground',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-danger',
  info: 'bg-info',
  glass: 'bg-foreground',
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
          className={cn('inline-block w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])}
        />
      )}
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';
export default Badge;
