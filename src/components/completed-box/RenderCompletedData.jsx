import RenderAttentionData from '../attention-box/RenderAttentionData';

/**
 * Renders the table rows for Completed (done) work items using the shared table layout.
 */
const RenderCompletedData = ({
  items = [],
  today = '',
  peopleMap,
  limit,
  onSelectItem,
  emptyMessage = 'No completed work items found.',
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
    tone="neutral"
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

export default RenderCompletedData;
