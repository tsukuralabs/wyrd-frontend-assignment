import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import { ArrowRightIcon, DoneCircleIcon } from '../../icons/icons';
import {
  buildPeopleAndClientMaps,
  getDoneItems,
} from '../../utils/attentionUtils';
import RenderCompletedData from './RenderCompletedData';
import '../attention-box/AttentionBox.css';
import './CompletedBox.css';

/**
 * Displays the Completed summary card when "Hide Done" is toggled off,
 * with a View all trigger to inspect every finished work item.
 */
const CompletedBox = ({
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

  const doneItems = useMemo(() => getDoneItems(items), [items]);

  return (
    <section className="attention-box completed-box my-3" aria-label="Completed">
      <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 completed-box__header">
        <div className="d-flex flex-column">
          <div className="attention-box__title-group">
            <DoneCircleIcon />
            <h2 className="attention-box__title completed-box__title">
              Completed
            </h2>
            <span className="attention-box__count">({doneItems.length})</span>
          </div>
          <span
            className="d-md-none attention-box__mobile-subtitle"
            style={{ color: COLORS.inkSoft }}
          >
            Finished deliverables ready for client sign-off.
          </span>
        </div>

        <button
          type="button"
          className="attention-box__view-all completed-box__view-all"
          onClick={() => onViewAll?.()}
        >
          <span>View all</span>
          <span className="attention-box__view-all-arrow">
            <ArrowRightIcon />
          </span>
        </button>
      </div>

      <RenderCompletedData
        items={doneItems}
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

export default CompletedBox;
