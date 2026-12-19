import { useMemo, useState } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import {
  buildPeopleAndClientMaps,
  filterByClientAndOwner,
  formatDueDate,
  getDoneItems,
} from '../../utils/attentionUtils';
import { BackArrowIcon, DoneCircleIcon } from '../../icons/icons';
import ThemedSelect from '../common/ThemedSelect';
import WorkItemDetailDrawer from '../common/WorkItemDetailDrawer';
import RenderCompletedData from './RenderCompletedData';
import '../attention-box/AttentionBox.css';
import './CompletedBox.css';

/**
 * Full-page Completed view shown when clicking "View all" on CompletedBox.
 */
const CompletedPage = ({
  items = workItems.items,
  today = workItems.today,
  peopleData = peopleAndClients,
  initialSelectedItem = null,
  backLabel = 'Back to All work',
  onBack,
  onRestoreData,
}) => {
  const [priorityTab, setPriorityTab] = useState('all');
  const [clientFilter, setClientFilter] = useState('All');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState(initialSelectedItem);

  const { peopleMap, clientsMap } = useMemo(
    () => buildPeopleAndClientMaps(peopleData),
    [peopleData]
  );

  const doneItems = useMemo(() => getDoneItems(items), [items]);

  const scopedItems = useMemo(
    () => filterByClientAndOwner(doneItems, clientFilter, ownerFilter),
    [doneItems, clientFilter, ownerFilter]
  );

  const counts = useMemo(() => {
    const map = { all: scopedItems.length, urgent: 0, high: 0, normal: 0, low: 0 };
    for (const item of scopedItems) {
      if (item.priority in map) map[item.priority] += 1;
    }
    return map;
  }, [scopedItems]);

  const filteredItems = useMemo(() => {
    return scopedItems.filter((item) => {
      if (priorityTab !== 'all' && item.priority !== priorityTab) return false;
      return true;
    });
  }, [scopedItems, priorityTab]);

  const clientCount = useMemo(
    () => new Set(doneItems.map((item) => item.client)).size,
    [doneItems]
  );

  const clientOptions = useMemo(
    () => [
      { value: 'All', label: 'All' },
      ...(peopleData.clients || []).map((client) => ({
        value: client.name,
        label: client.name,
      })),
    ],
    [peopleData]
  );

  const ownerOptions = useMemo(
    () => [
      { value: 'All', label: 'All' },
      ...(peopleData.people || []).map((person) => ({
        value: person.initials,
        label: person.initials,
        menuLabel: `${person.initials} — ${person.name}`,
      })),
    ],
    [peopleData]
  );

  const hasActiveFilters =
    priorityTab !== 'all' || clientFilter !== 'All' || ownerFilter !== 'All';

  const tabs = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'urgent', label: `Urgent (${counts.urgent})` },
    { key: 'high', label: `High (${counts.high})` },
    { key: 'normal', label: `Normal (${counts.normal})` },
    { key: 'low', label: `Low (${counts.low})` },
  ];

  return (
    <main className="main flex-grow-1 body-surface p-3 p-md-4 p-lg-5">
      <div className="container-fluid p-0">
        <div className="mb-3">
          <button
            type="button"
            className="attention-page-back"
            onClick={() => onBack?.()}
          >
            <BackArrowIcon />
            <span>{backLabel}</span>
          </button>
        </div>

        <header className="page-head pb-3 mb-4 d-flex flex-wrap justify-content-between align-items-end gap-3">
          <div>
            <div className="body-eyebrow text-uppercase">Production · Archive</div>
            <h1 className="body-title text-start m-0">Completed</h1>
            <p className="subtitle mb-0 mt-1">
              {doneItems.length} finished deliverables across {clientCount} clients
            </p>
          </div>
          <div className="small text-muted">
            Today: <strong style={{ color: COLORS.ink }}>{formatDueDate(today)}</strong>
          </div>
        </header>

        {/* Filter Controls */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div
            className="d-flex flex-wrap align-items-center gap-2"
            role="tablist"
            aria-label="Completed priority filters"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={priorityTab === tab.key}
                className={`attention-page-tab completed-page-tab ${
                  priorityTab === tab.key ? 'is-active' : ''
                }`}
                onClick={() => setPriorityTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <ThemedSelect
              ariaLabel="Filter by client"
              prefix="Client: "
              value={clientFilter}
              options={clientOptions}
              onChange={setClientFilter}
              align="right"
            />

            <ThemedSelect
              ariaLabel="Filter by owner"
              prefix="Owner: "
              value={ownerFilter}
              options={ownerOptions}
              onChange={setOwnerFilter}
              align="right"
            />

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none text-muted"
                onClick={() => {
                  setPriorityTab('all');
                  setClientFilter('All');
                  setOwnerFilter('All');
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <WorkItemDetailDrawer
          item={selectedItem}
          today={today}
          peopleMap={peopleMap}
          clientsMap={clientsMap}
          onClose={() => setSelectedItem(null)}
        />

        {/* Full Completed Table */}
        <section
          className="attention-box completed-box"
          aria-label="All Completed items"
        >
          <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 completed-box__header">
            <div className="attention-box__title-group">
              <DoneCircleIcon />
              <h2 className="attention-box__title completed-box__title">
                Completed
              </h2>
              <span className="attention-box__count">({filteredItems.length})</span>
            </div>

            <span className="small text-muted d-none d-sm-inline">
              Click any row to inspect owner &amp; client details
            </span>
          </div>

          <RenderCompletedData
            items={filteredItems}
            today={today}
            peopleMap={peopleMap}
            onSelectItem={setSelectedItem}
            emptyTitle={
              hasActiveFilters
                ? 'No matching completed items'
                : onRestoreData
                  ? 'No completed items yet'
                  : 'No completed work items found.'
            }
            emptyDescription={
              hasActiveFilters
                ? 'No completed items match the selected filters.'
                : onRestoreData
                  ? 'Switch back to Normal data to view finished deliverables.'
                  : undefined
            }
            emptyActionLabel={
              hasActiveFilters
                ? 'Reset filters'
                : onRestoreData
                  ? 'Load normal data'
                  : undefined
            }
            onEmptyAction={
              hasActiveFilters
                ? () => {
                  setPriorityTab('all');
                  setClientFilter('All');
                  setOwnerFilter('All');
                }
                : onRestoreData
            }
          />
        </section>
      </div>
    </main>
  );
};

export default CompletedPage;
