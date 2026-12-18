import COLORS from '../../styles/colors';
import {
  STATUS_LABELS,
  formatDueDate,
  getDayDiff,
  resolveOwners,
} from '../../utils/attentionUtils';

/**
 * Displays resolved owner, client, and due-date details for a selected work item.
 */
const WorkItemDetailDrawer = ({
  item,
  today,
  peopleMap,
  clientsMap,
  onClose,
}) => {
  if (!item) return null;

  const owners = resolveOwners(item.owners, peopleMap);
  const clientMeta = clientsMap?.get(item.client);
  const dayDiff = getDayDiff(item.due, today);

  return (
    <div className="attention-detail-drawer p-3 px-md-4 py-md-3 mb-3">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <div>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <span className="attention-cell-id">{item.id}</span>
            <span
              className={`attention-status-pill attention-status-pill--${item.status}`}
            >
              {STATUS_LABELS[item.status] || item.status}
            </span>
            <span className={`attention-priority attention-priority--${item.priority}`}>
              {item.priority === 'urgent'
                ? 'URGENT'
                : `${item.priority} priority`}
            </span>
          </div>
          <h2 className="h6 mb-2 fw-semibold" style={{ color: COLORS.ink }}>
            {item.title}
          </h2>
          <div className="d-flex flex-wrap gap-4 small text-muted">
            <span>
              <strong style={{ color: COLORS.ink }}>Client:</strong> {item.client}
              {clientMeta?.brands?.length
                ? ` (${clientMeta.brands.join(', ')})`
                : ''}
            </span>
            <span>
              <strong style={{ color: COLORS.ink }}>Brand / Type:</strong> {item.brand} · {item.type}
            </span>
            <span>
              <strong style={{ color: COLORS.ink }}>Due:</strong> {formatDueDate(item.due)}
              {item.status !== 'done' && dayDiff !== null && dayDiff < 0
                ? ` (${Math.abs(dayDiff)}d overdue)`
                : item.status !== 'done' && dayDiff === 0
                  ? ' (Due today)'
                  : ''}
            </span>
            <span>
              <strong style={{ color: COLORS.ink }}>Owners:</strong>{' '}
              {owners
                .map((owner) => `${owner.name} (${owner.role})`)
                .join(', ')}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn-close btn-sm"
          aria-label="Close item details"
          onClick={onClose}
        />
      </div>
    </div>
  );
};

export default WorkItemDetailDrawer;
