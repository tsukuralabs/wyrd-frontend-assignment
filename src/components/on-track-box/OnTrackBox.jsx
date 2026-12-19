import { useMemo } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import { ArrowRightIcon, CheckCircleIcon } from '../../icons/icons';
import {
  buildPeopleAndClientMaps,
  getOnTrackItems,
} from '../../utils/attentionUtils';
import RenderOnTrackData from './RenderOnTrackData';
import '../attention-box/AttentionBox.css';
import './OnTrackBox.css';

/**
 * Displays the On Track summary card with healthy upcoming/active items
 * and a View all trigger to inspect the full list.
 */
const OnTrackBox = ({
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

  const onTrackItems = useMemo(
    () => getOnTrackItems(items, today),
    [items, today]
  );

  return (
    <section className="attention-box on-track-box my-3" aria-label="On Track">
      <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 on-track-box__header">
        <div className="d-flex flex-column">
          <div className="attention-box__title-group">
            <CheckCircleIcon />
            <h2 className="attention-box__title on-track-box__title">On Track</h2>
            <span className="attention-box__count">({onTrackItems.length})</span>
          </div>
          <span
            className="d-md-none attention-box__mobile-subtitle"
            style={{ color: COLORS.inkSoft }}
          >
            Work that is on track and on schedule.
          </span>
        </div>

        <button
          type="button"
          className="attention-box__view-all on-track-box__view-all"
          onClick={() => onViewAll?.()}
        >
          <span>View all</span>
          <span className="attention-box__view-all-arrow">
            <ArrowRightIcon />
          </span>
        </button>
      </div>

      <RenderOnTrackData
        items={onTrackItems}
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

export default OnTrackBox;
