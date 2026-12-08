import { memo, useId } from 'react';

const STAR_PATH =
  'M12 2.25l2.92 6.08 6.71.93-4.88 4.71 1.19 6.68L12 17.44l-5.94 3.21 1.19-6.68-4.88-4.71 6.71-.93L12 2.25z';
const STAR_MIN_X = 2.37;
const STAR_SPAN_X = 19.26;

/**
 * Stars
 * Renders a single proportionally filled score star paired with the numeric score.
 *
 * Props:
 *   rating    {number}  — score on a 0–5 scale (e.g. 4.8)
 *   showOutOf {boolean} — appends "/ 5" in detailed modal contexts
 */
const Stars = memo(({ rating, showOutOf = false }) => {
  const rawId = useId();
  const clipId = `star-score-${rawId.replace(/:/g, '')}`;
  const numeric = Number(rating);
  const clamped = Number.isFinite(numeric) ? Math.max(0, Math.min(5, numeric)) : 0;
  const ratio = clamped / 5;
  const clipWidth = ratio >= 1 ? 24 : Number((STAR_MIN_X + ratio * STAR_SPAN_X).toFixed(2));
  const formatted = clamped.toFixed(1);

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--warning-border)] bg-[var(--warning-bg)] px-2 py-0.5 text-caption font-semibold tabular-nums text-[var(--warning-text)]"
      aria-label={`Rating: ${formatted} out of 5`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5 shrink-0"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width={clipWidth} height="24" />
          </clipPath>
        </defs>
        <path
          d={STAR_PATH}
          fill="currentColor"
          className="text-[var(--warning-border)]"
        />
        <path
          d={STAR_PATH}
          fill="currentColor"
          clipPath={`url(#${clipId})`}
          className="text-[var(--warning)]"
        />
        <path
          d={STAR_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
          className="text-[var(--warning)]"
        />
      </svg>
      <span>{formatted}</span>
      {showOutOf && (
        <span className="font-medium opacity-75">/ 5</span>
      )}
    </span>
  );
});

Stars.displayName = 'Stars';

export default Stars;