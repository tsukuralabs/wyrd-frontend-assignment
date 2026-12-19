import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import { ArrowRightIcon } from '../../icons/icons';
import {
  buildPeopleAndClientMaps,
  getAttentionItems,
} from '../../utils/attentionUtils';
import RenderAttentionData from './RenderAttentionData';
import './AttentionBox.css';

/**
 * Displays the Needs Attention summary card with top-priority items
 * and a View all trigger to inspect every item requiring attention.
 */
const AttentionBox = ({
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

  const attentionItems = useMemo(
    () => getAttentionItems(items, today),
    [items, today]
  );

  return (
    <section className="attention-box my-3" aria-label="Needs Attention">
      <div className="attention-box__header px-3 py-2 px-md-4 py-md-3">
        <div className="d-flex flex-column">
          <div className="attention-box__title-group">
            <span className="attention-box__indicator" aria-hidden="true">
              <span className="attention-box__indicator-dot" />
            </span>
            <h2 className="attention-box__title">Needs Attention</h2>
            <span className="attention-box__count">({attentionItems.length})</span>
          </div>
          <span
            className="d-md-none attention-box__mobile-subtitle"
            style={{ color: COLORS.inkSoft }}
          >
            Overdue or high-priority work that needs your focus.
          </span>
        </div>

        <button
          type="button"
          className="attention-box__view-all"
          onClick={() => onViewAll?.()}
        >
          <span>View all</span>
          <span className="attention-box__view-all-arrow">
            <ArrowRightIcon />
          </span>
        </button>
      </div>

      <RenderAttentionData
        items={attentionItems}
        today={today}
        peopleMap={peopleMap}
        limit={previewLimit}
        tone="danger"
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

export default AttentionBox;
