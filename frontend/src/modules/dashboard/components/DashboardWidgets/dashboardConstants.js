import {
  HiOutlineMoon,
  HiOutlineSparkles,
  HiOutlineSun,
  HiOutlineNoSymbol,
} from 'react-icons/hi2';

export const DASH_SUB = 'text-[color:var(--text-secondary)]';
export const DASH_BRAND = 'text-[color:var(--brand-hover)]';
export const DASH_FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-elevated)]';

export const DASH_PILL = {
  success: 'bg-success-bg border border-success-border text-success-text',
  warning: 'bg-warning-bg border border-warning-border text-warning-text',
  danger: 'bg-danger-bg border border-danger-border text-danger-text',
  refund: 'bg-refund-bg border border-refund-border text-refund-text',
  info: 'bg-info-bg border border-info-border text-info-text',
  neutral: 'bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)]',
};

export const TONE_BOX = {
  amber: 'bg-warning-bg border border-warning-border text-warning-text',
  emerald: 'bg-success-bg border border-success-border text-success-text',
  blue: 'bg-info-bg border border-info-border text-info-text',
  violet: 'bg-refund-bg border border-refund-border text-refund-text',
  brand: 'bg-tint border border-tint-border text-tint-text',
  danger: 'bg-danger-bg border border-danger-border text-danger-text',
};

export const VOTE_OPTIONS = [
  {
    id: 'both',
    label: 'Both',
    description: 'Full-day meals',
    icon: HiOutlineSparkles,
    slotCls: 'border-slot-both-border bg-slot-both-bg text-slot-both-text',
    dotCls: 'bg-slot-both-bg border-slot-both-border text-slot-both-text',
  },
  {
    id: 'day',
    label: 'Day',
    description: 'Lunch only',
    icon: HiOutlineSun,
    slotCls: 'border-slot-day-border bg-slot-day-bg text-slot-day-text',
    dotCls: 'bg-slot-day-bg border-slot-day-border text-slot-day-text',
  },
  {
    id: 'night',
    label: 'Night',
    description: 'Dinner only',
    icon: HiOutlineMoon,
    slotCls: 'border-slot-night-border bg-slot-night-bg text-slot-night-text',
    dotCls: 'bg-slot-night-bg border-slot-night-border text-slot-night-text',
  },
  {
    id: 'off',
    label: 'Off',
    description: 'No meals today',
    icon: HiOutlineNoSymbol,
    slotCls: 'border-slot-off-border bg-slot-off-bg text-slot-off-text',
    dotCls: 'bg-slot-off-bg border-slot-off-border text-slot-off-text',
  },
];

export const VOTE_BASE_TOTALS = { total: 0, both: 0, day: 0, night: 0, off: 0 };

export const isUserDuty = (dutyUser, uid) => {
  if (!dutyUser || !uid) return false;
  if (typeof dutyUser === 'object') {
    const dutyId = dutyUser._id || dutyUser.id;
    return !!dutyId && String(dutyId) === String(uid);
  }
  return String(dutyUser) === String(uid);
};
