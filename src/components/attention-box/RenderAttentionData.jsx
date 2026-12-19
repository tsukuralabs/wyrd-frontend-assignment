import COLORS from '../../styles/colors';
import {
  STATUS_LABELS,
  formatDueDate,
  getAttentionFlags,
  getDayDiff,
  resolveOwners,
} from '../../utils/attentionUtils';
import EmptyState from '../common/EmptyState';
import './AttentionBox.css';

const PRIORITY_TEXT = {
  urgent: 'URGENT',
  high: 'high',
  normal: 'normal',
  low: 'low',
};

const MOBILE_DUE_PILL_STYLES = {
  danger: {
    className: 'attention-due-pill--danger',
    color: COLORS.overdue,
  },
  warning: {
    className: 'attention-due-pill--warning',
    color: COLORS.accent,
  },
  success: {
    className: 'attention-due-pill--success',
    color: COLORS.done,
  },
  neutral: {
    className: 'attention-due-pill--neutral',
    color: COLORS.inkSoft,
  },
};

/**
 * Renders the table rows for Needs Attention work items using data from
 * work-items.json and people-and-clients.json.
 */
const RenderAttentionData = ({
  items = [],
  today = '',
  peopleMap,
  limit,
  tone,
  showReasonTags = false,
  highlightOverdue = true,
  onSelectItem,
  emptyMessage = 'No work items currently need attention.',
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  emptyIcon,
}) => {
  const visibleItems = typeof limit === 'number' ? items.slice(0, limit) : items;

  if (visibleItems.length === 0) {
    return (
      <EmptyState
        compact
        icon={emptyIcon}
        title={emptyTitle || emptyMessage}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  const preparedRows = visibleItems.map((item) => {
    const { isOverdue, isBlocked, isUrgent } = getAttentionFlags(item, today);
    const dayDiff = getDayDiff(item.due, today);
    const resolvedOwners = resolveOwners(item.owners, peopleMap);
    const ownerInitials = resolvedOwners.map((owner) => owner.initials).join(' · ');
    const ownerTitle = resolvedOwners
      .map((owner) => `${owner.name} (${owner.role})`)
      .join(' · ');

    return {
      item,
      isOverdue,
      isBlocked,
      isUrgent,
      dayDiff,
      ownerInitials,
      ownerTitle,
      statusClass: `attention-status-pill--${item.status || 'todo'}`,
      statusLabel: STATUS_LABELS[item.status] || item.status,
      priorityClass: `attention-priority--${item.priority || 'normal'}`,
      priorityLabel: PRIORITY_TEXT[item.priority] || item.priority,
      dueLabel: formatDueDate(item.due),
      dueClass: highlightOverdue && isOverdue ? 'is-overdue' : 'is-upcoming',
    };
  });

  const renderReasonBadges = (row) =>
    showReasonTags && (
      <div className="attention-reason-badges">
        {row.isOverdue && (
          <span className="attention-reason-tag attention-reason-tag--overdue">
            {row.dayDiff !== null ? `${Math.abs(row.dayDiff)}d overdue` : 'Overdue'}
          </span>
        )}
        {row.isBlocked && (
          <span className="attention-reason-tag attention-reason-tag--blocked">
            Blocked
          </span>
        )}
        {row.isUrgent && (
          <span className="attention-reason-tag attention-reason-tag--urgent">
            Urgent priority
          </span>
        )}
      </div>
    );

  return (
    <>
      {/* Tablet & Laptop Table */}
      <div className="table-responsive d-none d-md-block">
        <table className="attention-table">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">TITLE</th>
              <th scope="col">CLIENT</th>
              <th scope="col">BRAND</th>
              <th scope="col">TYPE</th>
              <th scope="col">STATUS</th>
              <th scope="col">PRIORITY</th>
              <th scope="col">OWNERS</th>
              <th scope="col">DUE</th>
            </tr>
          </thead>
          <tbody>
            {preparedRows.map((row) => (
              <tr
                key={row.item.id}
                className={onSelectItem ? 'attention-table__row--interactive' : ''}
                onClick={onSelectItem ? () => onSelectItem(row.item) : undefined}
              >
                <td className="attention-cell-id">{row.item.id}</td>
                <td className="attention-cell-title">
                  <div>{row.item.title}</div>
                  {renderReasonBadges(row)}
                </td>
                <td className="attention-cell-meta">{row.item.client}</td>
                <td className="attention-cell-meta">{row.item.brand}</td>
                <td className="attention-cell-meta">{row.item.type}</td>
                <td>
                  <span className={`attention-status-pill ${row.statusClass}`}>
                    {row.statusLabel}
                  </span>
                </td>
                <td>
                  <span className={`attention-priority ${row.priorityClass}`}>
                    {row.priorityLabel}
                  </span>
                </td>
                <td className="attention-cell-owners" title={row.ownerTitle}>
                  {row.ownerInitials}
                </td>
                <td className={`attention-cell-due ${row.dueClass}`}>
                  {row.dueLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile 6-Column Compact Table (< 768px matching mobile design) */}
      <div className="table-responsive d-md-none">
        <table className="attention-table attention-table--mobile">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">TITLE</th>
              <th scope="col">CLIENT</th>
              <th scope="col">BRAND</th>
              <th scope="col">TYPE</th>
              <th scope="col">DUE</th>
            </tr>
          </thead>
          <tbody>
            {preparedRows.map((row) => {
              const resolvedTone =
                tone ||
                (row.isOverdue || row.isUrgent
                  ? 'danger'
                  : row.isBlocked
                    ? 'warning'
                    : row.item.status === 'done'
                      ? 'neutral'
                      : 'success');
              const duePill =
                MOBILE_DUE_PILL_STYLES[resolvedTone] ||
                MOBILE_DUE_PILL_STYLES.neutral;

              return (
                <tr
                  key={row.item.id}
                  className={onSelectItem ? 'attention-table__row--interactive' : ''}
                  onClick={onSelectItem ? () => onSelectItem(row.item) : undefined}
                >
                  <td className="attention-cell-id">{row.item.id}</td>
                  <td className="attention-cell-title attention-cell-title--mobile">
                    <div>{row.item.title}</div>
                    {renderReasonBadges(row)}
                  </td>
                  <td className="attention-cell-meta">{row.item.client}</td>
                  <td className="attention-cell-meta">{row.item.brand}</td>
                  <td className="attention-cell-meta">{row.item.type}</td>
                  <td>
                    <span
                      className={`attention-due-pill ${duePill.className}`}
                      style={{ color: duePill.color }}
                    >
                      {row.dueLabel}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default RenderAttentionData;
