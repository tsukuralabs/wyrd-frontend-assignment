import RenderAttentionData from '../attention-box/RenderAttentionData';

/**
 * Renders the table rows for In Progress / To Do work items using the shared
 * table layout while keeping due dates in the neutral card tone.
 */
const RenderInProgressData = ({
  items = [],
  today = '',
  peopleMap,
  limit,
  onSelectItem,
  emptyMessage = 'No active or upcoming work items found.',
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
    tone="warning"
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

export default RenderInProgressData;
