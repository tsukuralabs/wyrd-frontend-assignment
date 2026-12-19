import { useMemo, useState } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import {
  buildPeopleAndClientMaps,
  filterByClientAndOwner,
  formatDueDate,
  getInProgressItems,
} from '../../utils/attentionUtils';
import { BackArrowIcon, PauseCircleIcon } from '../../icons/icons';
import ThemedSelect from '../common/ThemedSelect';
import WorkItemDetailDrawer from '../common/WorkItemDetailDrawer';
import RenderInProgressData from './RenderInProgressData';
import '../attention-box/AttentionBox.css';
import './InProgressBox.css';

/**
 * Full-page In Progress view shown when clicking "View all" on InProgressBox.
 */
const InProgressPage = ({
  items = workItems.items,
  today = workItems.today,
  peopleData = peopleAndClients,
  initialSelectedItem = null,
  backLabel = 'Back to All work',
  onBack,
  onRestoreData,
}) => {
  const [statusTab, setStatusTab] = useState('all');
  const [clientFilter, setClientFilter] = useState('All');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState(initialSelectedItem);

  const { peopleMap, clientsMap } = useMemo(
    () => buildPeopleAndClientMaps(peopleData),
    [peopleData]
  );

  const inProgressItems = useMemo(() => getInProgressItems(items), [items]);

  const scopedItems = useMemo(
    () => filterByClientAndOwner(inProgressItems, clientFilter, ownerFilter),
    [inProgressItems, clientFilter, ownerFilter]
  );

  const counts = useMemo(() => {
    let inProgress = 0;
    let todo = 0;

    for (const item of scopedItems) {
      if (item.status === 'in_progress') inProgress += 1;
      if (item.status === 'todo') todo += 1;
    }

    return {
      all: scopedItems.length,
      inProgress,
      todo,
    };
  }, [scopedItems]);

  const filteredItems = useMemo(() => {
    return scopedItems.filter((item) => {
      if (statusTab === 'in_progress' && item.status !== 'in_progress') return false;
      if (statusTab === 'todo' && item.status !== 'todo') return false;
      return true;
    });
  }, [scopedItems, statusTab]);

  const clientCount = useMemo(
    () => new Set(inProgressItems.map((item) => item.client)).size,
    [inProgressItems]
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
    statusTab !== 'all' || clientFilter !== 'All' || ownerFilter !== 'All';

  const tabs = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'in_progress', label: `In Progress (${counts.inProgress})` },
    { key: 'todo', label: `ToDo (${counts.todo})` },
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
            <div className="body-eyebrow text-uppercase">Production · Pipeline</div>
            <h1 className="body-title text-start m-0">In Progress</h1>
            <p className="subtitle mb-0 mt-1">
              {inProgressItems.length} active and upcoming items across {clientCount} clients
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
            aria-label="In Progress status filters"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusTab === tab.key}
                className={`attention-page-tab in-progress-page-tab ${
                  statusTab === tab.key ? 'is-active' : ''
                }`}
                onClick={() => setStatusTab(tab.key)}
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
                  setStatusTab('all');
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

        {/* Full In Progress Table */}
        <section
          className="attention-box in-progress-box"
          aria-label="All In Progress items"
        >
          <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 in-progress-box__header">
            <div className="attention-box__title-group">
              <PauseCircleIcon />
              <h2 className="attention-box__title in-progress-box__title">
                In Progress
              </h2>
              <span className="attention-box__count">({filteredItems.length})</span>
            </div>

            <span className="small text-muted d-none d-sm-inline">
              Click any row to inspect owner &amp; client details
            </span>
          </div>

          <RenderInProgressData
            items={filteredItems}
            today={today}
            peopleMap={peopleMap}
            onSelectItem={setSelectedItem}
            emptyTitle={
              hasActiveFilters
                ? 'No matching in-progress items'
                : onRestoreData
                  ? 'No in-progress items yet'
                  : 'No active or upcoming work items found.'
            }
            emptyDescription={
              hasActiveFilters
                ? 'No items match the selected filters.'
                : onRestoreData
                  ? 'Switch back to Normal data to view active and queued deliverables.'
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
                  setStatusTab('all');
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

export default InProgressPage;
