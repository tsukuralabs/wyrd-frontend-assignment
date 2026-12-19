import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import { ArrowRightIcon, PauseCircleIcon } from '../../icons/icons';
import {
  buildPeopleAndClientMaps,
  getInProgressItems,
} from '../../utils/attentionUtils';
import RenderInProgressData from './RenderInProgressData';
import '../attention-box/AttentionBox.css';
import './InProgressBox.css';

/**
 * Displays the In Progress summary card with top active/upcoming items
 * and a View all trigger to inspect the full list.
 */
const InProgressBox = ({
  items = workItems.items,
  today = workItems.today,
  peopleData = peopleAndClients,
  previewLimit = 3,
  emptyMessage,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  onViewAll,
  onSelectItem,
}) => {
  const { peopleMap } = useMemo(
    () => buildPeopleAndClientMaps(peopleData),
    [peopleData]
  );

  const inProgressItems = useMemo(() => getInProgressItems(items), [items]);

  return (
    <section className="attention-box in-progress-box my-3" aria-label="In Progress">
      <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 in-progress-box__header">
        <div className="d-flex flex-column">
          <div className="attention-box__title-group">
            <PauseCircleIcon />
            <h2 className="attention-box__title in-progress-box__title">
              In Progress
            </h2>
            <span className="attention-box__count">({inProgressItems.length})</span>
          </div>
          <span
            className="d-md-none attention-box__mobile-subtitle"
            style={{ color: COLORS.inkSoft }}
          >
            Active and queued deliverables currently in flight.
          </span>
        </div>

        <button
          type="button"
          className="attention-box__view-all in-progress-box__view-all"
          onClick={() => onViewAll?.()}
        >
          <span>View all</span>
          <span className="attention-box__view-all-arrow">
            <ArrowRightIcon />
          </span>
        </button>
      </div>

      <RenderInProgressData
        items={inProgressItems}
        today={today}
        peopleMap={peopleMap}
        limit={previewLimit}
        emptyMessage={emptyMessage}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        emptyActionLabel={emptyActionLabel}
        onEmptyAction={onEmptyAction}
        onSelectItem={onSelectItem}
      />
    </section>
  );
};

export default InProgressBox;
