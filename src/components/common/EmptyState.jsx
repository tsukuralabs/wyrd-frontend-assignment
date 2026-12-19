import { EmptyTrayIcon } from '../../icons/icons';
import './EmptyState.css';

/**
 * Single reusable empty / no-data state component used across tables,
 * overview cards, grouped sections, and search views.
 */
const EmptyState = ({
  title = 'No data available',
  description,
  icon,
  actionLabel,
  onAction,
  compact = false,
  bordered = false,
  className = '',
}) => {
  const classes = [
    'empty-state',
    compact ? 'empty-state--compact' : '',
    bordered ? 'empty-state--bordered' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} role="status" aria-live="polite">
      <span className="empty-state__icon" aria-hidden="true">
        {icon ?? <EmptyTrayIcon size={compact ? 17 : 20} />}
      </span>

      <div className="empty-state__title">{title}</div>

      {description && (
        <p className="empty-state__description">{description}</p>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          className="empty-state__action"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
