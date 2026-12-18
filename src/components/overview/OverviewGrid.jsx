import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import {
  WarningIcon,
  BlockedIcon,
  FlameIcon,
  PlayIcon,
  ArrowRightIcon,
} from '../../icons/icons';
import './OverviewGrid.css';

const OverviewGrid = ({
  items = workItems.items,
  today = workItems.today,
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

  const cards = [
    {
      key: 'overdue',
      count: stats.overdue,
      title: 'Overdue',
      subtitle: 'Needs attention',
      variant: 'danger',
      icon: <WarningIcon />,
    },
    {
      key: 'blocked',
      count: stats.blocked,
      title: 'Blocked',
      subtitle: 'Requires intervention',
      variant: 'warning',
      icon: <BlockedIcon />,
    },
    {
      key: 'urgent_high',
      count: stats.urgentHigh,
      title: 'Urgent / High',
      subtitle: 'Incomplete tasks',
      variant: 'danger',
      icon: <FlameIcon />,
    },
    {
      key: 'in_progress',
      count: stats.inProgress,
      title: 'In Progress',
      subtitle: 'Currently active',
      variant: 'success',
      icon: <PlayIcon />,
    },
  ];

  return (
    <section className="overview-grid my-3" aria-label="Work items summary">
      <div className="row g-3">
        {cards.map((card) => (
          <div key={card.key} className="col-12 col-sm-6 col-xl-3">
            <button
              type="button"
              className={`overview-card overview-card--${card.variant} w-100 text-start d-flex justify-content-between align-items-center`}
              onClick={onCardClick ? () => onCardClick(card.key) : undefined}
            >
              <div className="d-flex align-items-start gap-3">
                <span className="overview-card__icon mt-1">{card.icon}</span>
                <div>
                  <div className="overview-card__count">{card.count}</div>
                  <div className="overview-card__title">{card.title}</div>
                  <div className="overview-card__subtitle">{card.subtitle}</div>
                </div>
              </div>

              <span className="overview-card__arrow rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0">
                <ArrowRightIcon />
              </span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OverviewGrid;