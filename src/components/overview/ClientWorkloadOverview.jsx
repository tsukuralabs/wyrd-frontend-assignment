import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import COLORS from '../../styles/colors';
import { ArrowRightIcon, BarChartIcon } from '../../icons/icons';
import EmptyState from '../common/EmptyState';
import './ClientWorkloadOverview.css';

const ClientWorkloadOverview = ({
  items = workItems.items,
  today = workItems.today,
  selectedClient = null,
  onSelectClient,
  onViewDetails,
  onRestoreData,
}) => {
  const clients = useMemo(() => {
    const map = new Map();

    for (const item of items) {
      if (!map.has(item.client)) {
        map.set(item.client, {
          name: item.client,
          total: 0,
          done: 0,
          inProgress: 0,
          blocked: 0,
          urgent: 0,
          overdue: 0,
        });
      }

      const entry = map.get(item.client);
      const isDone = item.status === 'done';

      entry.total += 1;
      if (isDone) entry.done += 1;
      if (item.status === 'in_progress') entry.inProgress += 1;
      if (item.status === 'blocked') entry.blocked += 1;
      if (!isDone && item.priority === 'urgent') entry.urgent += 1;
      if (!isDone && item.due && item.due < today) entry.overdue += 1;
    }

    return Array.from(map.values()).map((c) => {
      // Pick the most actionable badge + bar color for each client
      let badgeText = `${c.inProgress} active`;
      let badgeTone = 'success';
      let barTone = 'success';

      if (c.blocked > 0) {
        badgeText = `${c.blocked} blocked`;
        badgeTone = 'warning';
        barTone = 'warning';
      } else if (c.urgent > 0) {
        badgeText = `${c.urgent} urgent`;
        badgeTone = 'danger';
        barTone = c.urgent >= 2 ? 'danger' : 'success';
      } else if (c.overdue > 0) {
        badgeText = `${c.overdue} overdue`;
        badgeTone = 'danger';
        barTone = 'success';
      }

      // Progress bar reflects active + completed work share
      const activeShare = c.total
        ? Math.round(((c.inProgress + c.done) / c.total) * 100)
        : 0;

      return {
        ...c,
        badgeText,
        badgeTone,
        barTone,
        progressPct: Math.min(100, Math.max(12, activeShare)),
      };
    });
  }, [items, today]);

  return (
    <section
      className="workload-card p-3 p-lg-4 my-3"
      style={{
        backgroundColor: COLORS.page,
        borderColor: COLORS.rule,
      }}
      aria-label="Client Workload Overview"
    >
      {/* Header Row */}
      <div className="d-flex justify-content-between align-items-center mb-2 mb-md-3">
        <div className="d-flex align-items-center gap-2">
          <span
            className="workload-card__icon d-inline-flex align-items-center"
            style={{ color: COLORS.done }}
          >
            <BarChartIcon />
          </span>
          <h2
            className="workload-card__title m-0"
            style={{ color: COLORS.ink }}
          >
            Client Workload Overview
          </h2>
        </div>

        {onViewDetails && (
          <button
            type="button"
            className="btn btn-link p-0 text-decoration-none workload-card__link d-inline-flex d-md-none align-items-center gap-1"
            onClick={() => onViewDetails()}
            style={{ color: COLORS.ink }}
          >
            <span>View details</span>
            <ArrowRightIcon />
          </button>
        )}
      </div>

      {/* Clients Grid (horizontal 3-up scroll on mobile, grid on md+) */}
      {clients.length === 0 ? (
        <EmptyState
          compact
          title="No client workload data"
          description="Client metrics will appear here when deliverables are available."
          actionLabel={onRestoreData ? 'Load normal data' : undefined}
          onAction={onRestoreData}
        />
      ) : (
        <div className="row flex-nowrap flex-md-wrap overflow-x-auto g-2 g-lg-0 workload-grid">
        {clients.map((client, index) => (
          <div
            key={client.name}
            className={`col-5 col-sm-4 col-md-6 col-lg workload-col ${
              index === 0
                ? 'pe-md-2'
                : index === clients.length - 1
                  ? 'ps-md-2'
                  : 'px-md-2'
            }`}
          >
            {index < clients.length - 1 && (
              <span
                className="d-block workload-divider"
                aria-hidden="true"
              />
            )}
            <button
              type="button"
              className={`workload-item w-100 text-start ${
                selectedClient === client.name ? 'is-selected' : ''
              }`}
              aria-pressed={selectedClient === client.name}
              onClick={() => onSelectClient?.(client.name)}
              title={`${client.done} done · ${client.inProgress} in progress · ${client.blocked} blocked · ${client.overdue} overdue`}
            >
              <div className="workload-item__name text-truncate">
                {client.name}
              </div>

              <div className="workload-item__meta">
                <span className="workload-item__total">
                  {client.total} total
                </span>
                <span className="mx-1 text-muted">&bull;</span>
                <span className={`workload-badge--${client.badgeTone}`}>
                  {client.badgeText}
                </span>
              </div>

              <div
                className={`progress workload-progress workload-progress--${client.barTone}`}
                role="progressbar"
                aria-label={`${client.name} workload progress`}
                aria-valuenow={client.progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="progress-bar rounded-pill"
                  style={{ width: `${client.progressPct}%` }}
                />
              </div>
            </button>
          </div>
        ))}
        </div>
      )}
    </section>
  );
};

export default ClientWorkloadOverview;