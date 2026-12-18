import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import { MiniFlameIcon } from '../../icons/icons';
import './FilterBar.css';

const FilterPills = ({
  items = workItems.items,
  today = workItems.today,
  activeQuickFilter = null,
  onSelectQuickFilter,
}) => {
  const counts = useMemo(() => {
    let overdue = 0;
    let blocked = 0;
    let urgent = 0;
    let inProgress = 0;

    for (const item of items) {
      const isDone = item.status === 'done';
      if (!isDone && item.due && item.due < today) overdue += 1;
      if (item.status === 'blocked') blocked += 1;
      if (!isDone && item.priority === 'urgent') urgent += 1;
      if (item.status === 'in_progress') inProgress += 1;
    }

    return { overdue, blocked, urgent, inProgress };
  }, [items, today]);

  const pills = [
    {
      key: 'overdue',
      label: `Overdue (${counts.overdue})`,
      tone: 'danger',
      indicator: <span className="quick-dot quick-dot--danger" />,
    },
    {
      key: 'blocked',
      label: `Blocked (${counts.blocked})`,
      tone: 'warning',
      indicator: <span className="quick-dot quick-dot--warning" />,
    },
    {
      key: 'urgent',
      label: `Urgent (${counts.urgent})`,
      tone: 'danger',
      indicator: (
        <span className="quick-flame d-inline-flex align-items-center">
          <MiniFlameIcon />
        </span>
      ),
    },
    {
      key: 'in_progress',
      label: `In Progress (${counts.inProgress})`,
      tone: 'success',
      indicator: <span className="quick-dot quick-dot--success" />,
    },
  ];

  return (
    <div className="d-flex flex-nowrap flex-md-wrap align-items-center gap-2 flex-shrink-0">
      {pills.map((pill) => {
        const isActive = activeQuickFilter === pill.key;
        return (
          <button
            key={pill.key}
            type="button"
            className={`btn filter-pill filter-pill--tinted filter-pill--${pill.tone} rounded-pill d-inline-flex align-items-center gap-2 ${
              isActive ? 'is-active' : ''
            }`}
            aria-pressed={isActive}
            onClick={() => onSelectQuickFilter?.(isActive ? null : pill.key)}
          >
            {pill.indicator}
            <span>{pill.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default FilterPills;