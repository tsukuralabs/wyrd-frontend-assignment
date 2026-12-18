import {
  STATUS_LABELS,
  formatDueDate,
  getAttentionFlags,
  getDayDiff,
  resolveOwners,
} from '../../utils/attentionUtils';
import './AttentionBox.css';

const PRIORITY_TEXT = {
  urgent: 'URGENT',
  high: 'high',
  normal: 'normal',
  low: 'low',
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
  showReasonTags = false,
  highlightOverdue = true,
  onSelectItem,
  emptyMessage = 'No work items currently need attention.',
}) => {
  const visibleItems = typeof limit === 'number' ? items.slice(0, limit) : items;

  if (visibleItems.length === 0) {
    return <div className="attention-empty-state">{emptyMessage}</div>;
  }

  return (
    <div className="table-responsive">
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
          {visibleItems.map((item) => {
            const { isOverdue, isBlocked, isUrgent } = getAttentionFlags(item, today);
            const dayDiff = getDayDiff(item.due, today);
            const resolvedOwners = resolveOwners(item.owners, peopleMap);
            const ownerTitle = resolvedOwners
              .map((owner) => `${owner.name} (${owner.role})`)
              .join(' · ');
            const statusClass = `attention-status-pill--${item.status || 'todo'}`;
            const priorityClass = `attention-priority--${item.priority || 'normal'}`;

            return (
              <tr
                key={item.id}
                className={onSelectItem ? 'attention-table__row--interactive' : ''}
                onClick={onSelectItem ? () => onSelectItem(item) : undefined}
              >
                <td className="attention-cell-id">{item.id}</td>

                <td className="attention-cell-title">
                  <div>{item.title}</div>
                  {showReasonTags && (
                    <div className="attention-reason-badges">
                      {isOverdue && (
                        <span className="attention-reason-tag attention-reason-tag--overdue">
                          {dayDiff !== null ? `${Math.abs(dayDiff)}d overdue` : 'Overdue'}
                        </span>
                      )}
                      {isBlocked && (
                        <span className="attention-reason-tag attention-reason-tag--blocked">
                          Blocked
                        </span>
                      )}
                      {isUrgent && (
                        <span className="attention-reason-tag attention-reason-tag--urgent">
                          Urgent priority
                        </span>
                      )}
                    </div>
                  )}
                </td>

                <td className="attention-cell-meta">{item.client}</td>
                <td className="attention-cell-meta">{item.brand}</td>
                <td className="attention-cell-meta">{item.type}</td>

                <td>
                  <span className={`attention-status-pill ${statusClass}`}>
                    {STATUS_LABELS[item.status] || item.status}
                  </span>
                </td>

                <td>
                  <span className={`attention-priority ${priorityClass}`}>
                    {PRIORITY_TEXT[item.priority] || item.priority}
                  </span>
                </td>

                <td className="attention-cell-owners" title={ownerTitle}>
                  {resolvedOwners.map((owner) => owner.initials).join(' · ')}
                </td>

                <td
                  className={`attention-cell-due ${
                    highlightOverdue && isOverdue ? 'is-overdue' : 'is-upcoming'
                  }`}
                >
                  {formatDueDate(item.due)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default RenderAttentionData;
