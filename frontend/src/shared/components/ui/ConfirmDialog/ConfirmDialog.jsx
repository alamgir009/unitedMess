import { memo, useId } from 'react';
import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import { cn } from '@/core/utils/helpers/string.helper';
import Modal from '../Modal/Modal';
import Button from '../Button/Button';

const iconToneStyles = {
  red: {
    bg: 'bg-danger-bg border border-danger-border',
    icon: 'text-danger-text',
  },
  amber: {
    bg: 'bg-warning-bg border border-warning-border',
    icon: 'text-warning-text',
  },
  blue: {
    bg: 'bg-tint border border-tint-border',
    icon: 'text-tint-text',
  },
};

const actionClassName = 'h-auto min-h-[44px] whitespace-normal px-4 py-2 text-center [overflow-wrap:anywhere] sm:min-h-10 sm:min-w-[104px]';

const ConfirmDialog = memo(({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  icon: Icon = HiOutlineExclamationTriangle,
  iconColor = 'red',
  itemSummary = null,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isConfirming = false,
  variant = 'danger',
  appearance,
  isStacked = false,
  error,
}) => {
  const titleId = useId();
  const descriptionId = useId();
  const summaryId = useId();
  const tone = iconToneStyles[iconColor] || iconToneStyles.red;
  const isRecordDelete = appearance === 'record-delete';
  const footer = (
    <div className="grid w-full grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 sm:flex sm:items-center sm:justify-end sm:px-6">
      <Button
        variant="secondary"
        onClick={onClose}
        disabled={isConfirming}
        className={actionClassName}
      >
        {cancelLabel}
      </Button>
      <Button
        variant={variant}
        onClick={onConfirm}
        isLoading={isConfirming}
        aria-label={isRecordDelete && isConfirming ? 'Deleting…' : undefined}
        className={actionClassName}
      >
        {isConfirming ? 'Processing…' : confirmLabel}
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      accentColor={iconColor === 'blue' ? 'blue' : iconColor === 'amber' ? 'amber' : 'red'}
      size="sm"
      role="alertdialog"
      ariaLabelledBy={titleId}
      ariaDescribedBy={isRecordDelete && itemSummary ? `${descriptionId} ${summaryId}` : descriptionId}
      isBusy={isConfirming}
      isStacked={isStacked}
      showCloseButton={false}
      closeOnOverlayClick={!isRecordDelete && !isConfirming}
      className="max-w-[26rem] [&>[data-modal-body]]:p-0 [&>[data-modal-footer]]:p-0"
      footer={footer}
    >
      <div className="flex flex-col gap-4 px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex items-start gap-3.5">
          <div className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            tone.bg,
          )}>
            <Icon aria-hidden="true" className={cn('h-5 w-5', tone.icon)} />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h3 id={titleId} className="break-words text-[17px] font-semibold leading-snug tracking-tight text-foreground">
              {title}
            </h3>
            <p id={descriptionId} className="text-pretty text-sm leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          </div>
        </div>

        {itemSummary && (
          <div id={isRecordDelete ? summaryId : undefined} className="w-full">
            {itemSummary}
          </div>
        )}
        {error && (
          <p role="alert" className="break-words rounded-[var(--radius-md)] border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm text-danger-text">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
});

ConfirmDialog.displayName = 'ConfirmDialog';
export default ConfirmDialog;
