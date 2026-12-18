import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import COLORS from '../../styles/colors';
import './OverviewGrid.css';

const OverviewGrid = ({
  items = workItems.items,
  today = workItems.today,
  activeKey = null,
  onCardClick,
}) => {
  const stats = useMemo(() => {
    let overdue = 0;
    let blocked = 0;
    let urgentHigh = 0;
    let inProgress = 0;

    for (const item of items) {
      const isDone = item.status === 'done';

      if (!isDone && item.due && item.due < today) overdue += 1;
      if (item.status === 'blocked') blocked += 1;
      if (!isDone && (item.priority === 'urgent' || item.priority === 'high')) urgentHigh += 1;
      if (item.status === 'in_progress') inProgress += 1;
    }

    return { overdue, blocked, urgentHigh, inProgress };
  }, [items, today]);

  const metrics = [
    {
      key: 'overdue',
      count: stats.overdue,
      title: 'Overdue',
      subtitle: 'Needs attention',
      dotColor: COLORS.overdue,
    },
    {
      key: 'blocked',
      count: stats.blocked,
      title: 'Blocked',
      subtitle: 'Requires intervention',
      dotColor: COLORS.accent,
    },
    {
      key: 'urgent_high',
      count: stats.urgentHigh,
      title: 'Urgent / High',
      subtitle: 'Incomplete tasks',
      dotColor: COLORS.overdue,
    },
    {
      key: 'in_progress',
      count: stats.inProgress,
      title: 'In Progress',
      subtitle: 'Currently active',
      dotColor: COLORS.done,
    },
  ];

  return (
    <section
      className="overview-strip my-3"
      style={{
        backgroundColor: COLORS.page,
        borderColor: COLORS.rule,
      }}
      aria-label="Work items summary"
    >
      <div className="row g-0">
        {metrics.map((metric, index) => {
          const isSelected = activeKey === metric.key;
          const showRightDivider = index < metrics.length - 1;
          const rightDividerClass =
            index === 1 ? 'd-none d-md-block' : 'd-block';
          const showMobileBottomDivider = index < 2;

          return (
            <div key={metric.key} className="col-6 col-md-3 position-relative">
              {showRightDivider && (
                <span
                  className={`overview-strip__divider-v ${rightDividerClass}`}
                  aria-hidden="true"
                />
              )}
              {showMobileBottomDivider && (
                <span
                  className="overview-strip__divider-h d-md-none"
                  aria-hidden="true"
                />
              )}

              <button
                type="button"
                aria-pressed={isSelected}
                className={`overview-strip__item p-3 p-lg-4 w-100 h-100 text-start d-flex justify-content-between align-items-center gap-2 ${
                  isSelected ? 'is-selected' : ''
                }`}
                onClick={onCardClick ? () => onCardClick(metric.key) : undefined}
              >
                <div className="min-w-0">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span
                      className="overview-strip__dot flex-shrink-0"
                      style={{ backgroundColor: metric.dotColor }}
                      aria-hidden="true"
                    />
                    <span
                      className="overview-strip__title text-truncate"
                      style={{ color: COLORS.inkSoft }}
                    >
                      {metric.title}
                    </span>
                  </div>

                  <div
                    className="overview-strip__count"
                    style={{ color: COLORS.ink }}
                  >
                    {metric.count}
                  </div>

                  <div
                    className="overview-strip__subtitle d-none d-sm-block text-truncate"
                    style={{ color: COLORS.muted }}
                  >
                    {metric.subtitle}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OverviewGrid;
