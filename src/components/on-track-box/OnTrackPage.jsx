import { useMemo, useState } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import {
  buildPeopleAndClientMaps,
  filterByClientAndOwner,
  formatDueDate,
  getOnTrackItems,
} from '../../utils/attentionUtils';
import { BackArrowIcon, CheckCircleIcon } from '../../icons/icons';
import ThemedSelect from '../common/ThemedSelect';
import WorkItemDetailDrawer from '../common/WorkItemDetailDrawer';
import RenderOnTrackData from './RenderOnTrackData';
import '../attention-box/AttentionBox.css';
import './OnTrackBox.css';

/**
 * Full-page On Track view shown when clicking "View all" on OnTrackBox.
 */
const OnTrackPage = ({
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

  const onTrackItems = useMemo(
    () => getOnTrackItems(items, today),
    [items, today]
  );

  const scopedItems = useMemo(
    () => filterByClientAndOwner(onTrackItems, clientFilter, ownerFilter),
    [onTrackItems, clientFilter, ownerFilter]
  );

  const counts = useMemo(() => {
    let inProgress = 0;
    let clientReview = 0;
    let todo = 0;

    for (const item of scopedItems) {
      if (item.status === 'in_progress') inProgress += 1;
      if (item.status === 'client_review') clientReview += 1;
      if (item.status === 'todo') todo += 1;
    }

    return {
      all: scopedItems.length,
      inProgress,
      clientReview,
      todo,
    };
  }, [scopedItems]);

  const filteredItems = useMemo(() => {
    return scopedItems.filter((item) => {
      if (statusTab !== 'all' && item.status !== statusTab) return false;
      return true;
    });
  }, [scopedItems, statusTab]);

  const clientCount = useMemo(
    () => new Set(onTrackItems.map((item) => item.client)).size,
    [onTrackItems]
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
    { key: 'client_review', label: `Client Review (${counts.clientReview})` },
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
            <div className="body-eyebrow text-uppercase">Production · Healthy</div>
            <h1 className="body-title text-start m-0">On Track</h1>
            <p className="subtitle mb-0 mt-1">
              {onTrackItems.length} on-schedule items across {clientCount} clients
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
            aria-label="On Track status filters"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusTab === tab.key}
                className={`attention-page-tab on-track-page-tab ${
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

        {/* Full On Track Table */}
        <section
          className="attention-box on-track-box"
          aria-label="All On Track items"
        >
          <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 on-track-box__header">
            <div className="attention-box__title-group">
              <CheckCircleIcon />
              <h2 className="attention-box__title on-track-box__title">
                On Track
              </h2>
              <span className="attention-box__count">({filteredItems.length})</span>
            </div>

            <span className="small text-muted d-none d-sm-inline">
              Click any row to inspect owner &amp; client details
            </span>
          </div>

          <RenderOnTrackData
            items={filteredItems}
            today={today}
            peopleMap={peopleMap}
            onSelectItem={setSelectedItem}
            emptyTitle={
              hasActiveFilters
                ? 'No matching on-track items'
                : onRestoreData
                  ? 'No on-track items yet'
                  : 'No on-track work items found.'
            }
            emptyDescription={
              hasActiveFilters
                ? 'No on-track items match the selected filters.'
                : onRestoreData
                  ? 'Switch back to Normal data to view on-schedule deliverables.'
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

export default OnTrackPage;
