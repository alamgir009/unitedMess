import { forwardRef, useCallback, useEffect, useId, useRef } from 'react';
import { cn } from '@/core/utils/helpers/string.helper';
import { Check, Minus } from 'lucide-react';

const CHECKBOX_SIZES = {
  sm: {
    box: 'w-[var(--checkbox-size-sm)] h-[var(--checkbox-size-sm)]',
    icon: 'w-[var(--checkbox-icon-sm)] h-[var(--checkbox-icon-sm)]',
    gap: 'gap-[var(--checkbox-gap-sm)]',
    label: 'text-xs font-semibold leading-4',
    touchMin: 'min-h-[var(--control-height-sm)] sm:min-h-0',
  },
  md: {
    box: 'w-[var(--checkbox-size-md)] h-[var(--checkbox-size-md)]',
    icon: 'w-[var(--checkbox-icon-md)] h-[var(--checkbox-icon-md)]',
    gap: 'gap-[var(--checkbox-gap-md)]',
    label: 'text-sm font-medium leading-5',
    touchMin: 'min-h-[var(--touch-target-min)] sm:min-h-0',
  },
};

export const Checkbox = forwardRef(({
  id: explicitId,
  size = 'md',
  checked = false,
  indeterminate = false,
  onChange,
  disabled = false,
  label,
  description,
  error,
  className = '',
  name,
  value,
  ...props
}, ref) => {
  const reactId = useId();
  const id = explicitId || `checkbox-${reactId.replace(/:/g, '')}`;
  const innerRef = useRef(null);

  const setRefs = useCallback((node) => {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }, [ref]);

  useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [indeterminate]);

  const cfg = CHECKBOX_SIZES[size] || CHECKBOX_SIZES.md;
  const hasDescription = Boolean(description);
  const hasText = Boolean(label || description || error);

  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex shrink-0 cursor-pointer select-none group',
        hasText ? [cfg.gap, cfg.touchMin, hasDescription ? 'items-start py-[var(--space-1)]' : 'items-center'] : 'items-center justify-center',
        disabled && 'cursor-not-allowed opacity-60',
        className
      )}
    >
      <div
        className={cn(
          'relative flex items-center justify-center shrink-0',
          cfg.box,
          hasDescription && 'mt-0.5',
        )}
      >
        <input
          ref={setRefs}
          id={id}
          type="checkbox"
          data-primitive="checkbox"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          aria-invalid={error ? 'true' : undefined}
          className="appearance-none m-0 p-0 border-0 absolute -top-2 -left-2 w-[calc(100%+var(--space-4))] h-[calc(100%+var(--space-4))] sm:inset-0 sm:w-full sm:h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed peer"
          {...props}
        />

        <div
          aria-hidden="true"
          className={cn(
            cfg.box,
            'rounded-[var(--checkbox-radius)] border-[length:var(--checkbox-border-width)] transition-all duration-[var(--duration-fast,120ms)] ease-out pointer-events-none',
            'flex items-center justify-center',
            'border-[var(--input-border)] bg-[var(--input-bg)]',
            '[@media(hover:hover)]:group-hover:border-[var(--input-border-hover)]',
            'control-focus-indicator peer-focus-visible:transition-none',
            (checked || indeterminate) && 'bg-[var(--brand)] border-[var(--brand)] text-[var(--text-on-brand)]',
            error && 'border-[var(--input-border-error)] [@media(hover:hover)]:group-hover:border-[var(--input-border-error)]',
            disabled && 'bg-[var(--input-bg-disabled)] border-[var(--input-border)] text-[var(--text-disabled)]',
          )}
        >
          {indeterminate ? (
            <Minus className={cn(cfg.icon, 'stroke-[3]')} />
          ) : checked ? (
            <Check className={cn(cfg.icon, 'stroke-[3]')} />
          ) : null}
        </div>
      </div>

      {hasText && (
        <div
          className={cn(
            'flex flex-col cursor-pointer justify-center',
            disabled && 'cursor-not-allowed text-[var(--text-disabled)]',
          )}
        >
          {label && (
            <span className={cn(cfg.label, 'text-[var(--text-primary)]')}>
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs text-[var(--text-muted)] mt-0.5 leading-normal">
              {description}
            </span>
          )}
          {error && (
            <span className="text-xs font-semibold text-[var(--danger-text)] mt-1">
              {error}
            </span>
          )}
        </div>
      )}
    </label>
  );
});

Checkbox.displayName = 'Checkbox';
export default Checkbox;
