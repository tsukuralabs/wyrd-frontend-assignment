import { useMemo, useState } from 'react';
import peopleAndClients from '../../../data/people-and-clients.json';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  DoneCircleIcon,
  PauseCircleIcon,
} from '../../icons/icons';
import {
  buildPeopleAndClientMaps,
  buildWorkGroups,
} from '../../utils/attentionUtils';
import RenderAttentionData from '../attention-box/RenderAttentionData';
import WorkItemDetailDrawer from '../common/WorkItemDetailDrawer';
import EmptyState from '../common/EmptyState';
import '../attention-box/AttentionBox.css';
import '../in-progress-box/InProgressBox.css';
import '../on-track-box/OnTrackBox.css';
import '../completed-box/CompletedBox.css';

const TONE_CONFIG = {
  danger: {
    boxClass: '',
    headerClass: '',
    titleClass: '',
    viewAllClass: '',
    icon: (
      <span className="attention-box__indicator" aria-hidden="true">
        <span className="attention-box__indicator-dot" />
      </span>
    ),
  },
  warning: {
    boxClass: 'in-progress-box',
    headerClass: 'in-progress-box__header',
    titleClass: 'in-progress-box__title',
    viewAllClass: 'in-progress-box__view-all',
    icon: <PauseCircleIcon />,
  },
  success: {
    boxClass: 'on-track-box',
    headerClass: 'on-track-box__header',
    titleClass: 'on-track-box__title',
    viewAllClass: 'on-track-box__view-all',
    icon: <CheckCircleIcon />,
  },
  neutral: {
    boxClass: 'completed-box',
    headerClass: 'completed-box__header',
    titleClass: 'completed-box__title',
    viewAllClass: 'completed-box__view-all',
    icon: <DoneCircleIcon />,
  },
};

/**
 * Renders work items grouped by Status, Client, or Due Date when Group By
 * is switched away from the default Priority triage view.
 */
const GroupedWorkBoxes = ({
  items = [],
  today = '',
  groupBy,
  hideDone = true,
  peopleData = peopleAndClients,
  emptyTitle = 'No work items match the selected filters.',
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
}) => {
  const [expandedGroups, setExpandedGroups] = useState({});
  const [selectedItem, setSelectedItem] = useState(null);

  const { peopleMap, clientsMap } = useMemo(
    () => buildPeopleAndClientMaps(peopleData),
    [peopleData]
  );

  const groups = useMemo(
    () => buildWorkGroups(items, today, groupBy, hideDone),
    [items, today, groupBy, hideDone]
  );

  const toggleExpand = (groupKey) => {
    setExpandedGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  if (groups.length === 0) {
    return (
      <section className="attention-box completed-box my-3">
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      </section>
    );
  }

  return (
    <div>
      <WorkItemDetailDrawer
        item={selectedItem}
        today={today}
        peopleMap={peopleMap}
        clientsMap={clientsMap}
        onClose={() => setSelectedItem(null)}
      />

      {groups.map((group) => {
        const tone = TONE_CONFIG[group.tone] || TONE_CONFIG.neutral;
        const isExpanded = Boolean(expandedGroups[group.key]);
        const hasMore = group.items.length > 3;

        return (
          <section
            key={group.key}
            className={`attention-box ${tone.boxClass} my-3`}
            aria-label={`${group.title} (${group.items.length})`}
          >
            <div className={`attention-box__header px-3 py-2 px-md-4 py-md-3 ${tone.headerClass}`}>
              <div className="attention-box__title-group">
                {tone.icon}
                <h2 className={`attention-box__title ${tone.titleClass}`}>
                  {group.title}
                </h2>
                <span className="attention-box__count">
                  ({group.items.length})
                </span>
              </div>

              {hasMore && (
                <button
                  type="button"
                  className={`attention-box__view-all ${tone.viewAllClass}`}
                  onClick={() => toggleExpand(group.key)}
                >
                  <span>
                    {isExpanded ? 'Show top 3' : `Show all (${group.items.length})`}
                  </span>
                  <span className="attention-box__view-all-arrow">
                    <ArrowRightIcon />
                  </span>
                </button>
              )}
            </div>

            <RenderAttentionData
              items={group.items}
              today={today}
              peopleMap={peopleMap}
              limit={isExpanded ? undefined : 3}
              tone={group.tone}
              highlightOverdue={group.tone === 'danger'}
              onSelectItem={setSelectedItem}
            />
          </section>
        );
      })}
    </div>
  );
};

export default GroupedWorkBoxes;
