import React from 'react';
import { cn } from '@/core/utils/helpers/string.helper';

export const Spinner = ({ size = 'md', className = '', color = 'primary' }) => {
  const sizes = {
    xs: 'w-3 h-3 border',
    sm: 'w-4 h-4 border-2',
    md: 'w-5 h-5 border-2',
    lg: 'w-7 h-7 border-2',
    xl: 'w-9 h-9 border-[3px]',
  };

  const colors = {
    primary: 'border-primary/30 border-t-primary',
    white: 'border-white/30 border-t-white',
    current: 'border-current/30 border-t-current',
  };

  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        'animate-spin rounded-full',
        sizes[size],
        colors[color] || colors.primary,
        className,
      )}
    />
  );
};

export const DotsLoader = ({ size = 'md', className = '' }) => {
  const dotSizes = {
    xs: 'w-1 h-1',
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
    xl: 'w-3 h-3',
  };

  const delays = ['', '[animation-delay:120ms]', '[animation-delay:240ms]'];

  return (
    <div className={cn('flex items-center gap-1', className)} role="status" aria-label="Loading">
      {delays.map((delayCls, i) => (
        <div
          key={i}
          className={cn(
            dotSizes[size],
            'rounded-full bg-current animate-pulse',
            delayCls,
          )}
        />
      ))}
    </div>
  );
};

export const PulseLoader = ({ className = '' }) => (
  <div className={cn('flex items-center gap-2', className)} role="status" aria-label="Loading">
    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
      <div className="h-full bg-primary rounded-full animate-pulse w-2/5" />
    </div>
  </div>
);

export const Skeleton = ({ className = '', as: Component = 'div' }) => (
  <Component className={cn('skeleton', className)} aria-hidden="true" />
);

export const FullPageLoader = ({ label = 'Loading…' }) => (
  <div
    className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background px-4"
    role="status"
    aria-label={label}
  >
    <div className="card-elevated flex flex-col items-center gap-4 px-8 py-7">
      <Spinner size="xl" color="primary" />
      <p className="text-sm font-semibold text-muted-foreground tracking-wide">
        {label}
      </p>
    </div>
  </div>
);

export const SkeletonCard = React.memo(() => (
  <div className="card-base p-5 animate-pulse motion-reduce:animate-none">
    <div className="flex justify-between mb-4">
      <div className="space-y-2">
        <div className="h-7 w-14 bg-muted rounded-md" />
        <div className="h-3 w-28 bg-muted rounded" />
      </div>
      <div className="h-6 w-14 bg-muted rounded-full" />
    </div>
    <div className="h-3 w-full bg-muted rounded mb-1.5" />
    <div className="h-3 w-2/3 bg-muted rounded mb-5" />
    <div className="h-8 w-full bg-muted rounded-lg" />
  </div>
));

Spinner.displayName = 'Spinner';
DotsLoader.displayName = 'DotsLoader';
PulseLoader.displayName = 'PulseLoader';
Skeleton.displayName = 'Skeleton';
FullPageLoader.displayName = 'FullPageLoader';
SkeletonCard.displayName = 'SkeletonCard';

const Loader = ({ variant = 'spinner', ...props }) => {
  switch (variant) {
    case 'dots': return <DotsLoader {...props} />;
    case 'pulse': return <PulseLoader {...props} />;
    case 'skeleton': return <Skeleton {...props} />;
    case 'fullPage': return <FullPageLoader {...props} />;
    default: return <Spinner {...props} />;
  }
};

Loader.displayName = 'Loader';
export default Loader;
