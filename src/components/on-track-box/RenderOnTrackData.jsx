import RenderAttentionData from '../attention-box/RenderAttentionData';

/**
 * Renders the table rows for On Track work items using the shared table layout.
 */
const RenderOnTrackData = ({
  items = [],
  today = '',
  peopleMap,
  limit,
  onSelectItem,
  emptyMessage = 'No on-track work items found.',
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
}) => (
  <RenderAttentionData
    items={items}
    today={today}
    peopleMap={peopleMap}
    limit={limit}
    tone="success"
    highlightOverdue={false}
    showReasonTags={false}
    onSelectItem={onSelectItem}
    emptyMessage={emptyMessage}
    emptyTitle={emptyTitle}
    emptyDescription={emptyDescription}
    emptyActionLabel={emptyActionLabel}
    onEmptyAction={onEmptyAction}
  />
);

export default RenderOnTrackData;
