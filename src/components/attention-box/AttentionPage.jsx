import { useMemo, useState } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import {
  buildPeopleAndClientMaps,
  filterByClientAndOwner,
  formatDueDate,
  getAttentionFlags,
  getAttentionItems,
} from '../../utils/attentionUtils';
import { BackArrowIcon } from '../../icons/icons';
import RenderAttentionData from './RenderAttentionData';
import ThemedSelect from '../common/ThemedSelect';
import WorkItemDetailDrawer from '../common/WorkItemDetailDrawer';
import './AttentionBox.css';

/**
 * Full-page Needs Attention view shown when clicking "View all" on AttentionBox.
 */
const AttentionPage = ({
  items = workItems.items,
  today = workItems.today,
  peopleData = peopleAndClients,
  initialSelectedItem = null,
  backLabel = 'Back to All work',
  onBack,
  onRestoreData,
}) => {
  const [reasonFilter, setReasonFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('All');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState(initialSelectedItem);

  const { peopleMap, clientsMap } = useMemo(
    () => buildPeopleAndClientMaps(peopleData),
    [peopleData]
  );

  const attentionItems = useMemo(
    () => getAttentionItems(items, today),
    [items, today]
  );

  const scopedItems = useMemo(
    () => filterByClientAndOwner(attentionItems, clientFilter, ownerFilter),
    [attentionItems, clientFilter, ownerFilter]
  );

  const counts = useMemo(() => {
    let overdue = 0;
    let blocked = 0;
    let urgent = 0;
    let todo = 0;

    for (const item of scopedItems) {
      const flags = getAttentionFlags(item, today);
      if (flags.isOverdue) overdue += 1;
      if (flags.isBlocked) blocked += 1;
      if (flags.isUrgent) urgent += 1;
      if (item.status === 'todo') todo += 1;
    }

    return {
      all: scopedItems.length,
      overdue,
      blocked,
      urgent,
      todo,
    };
  }, [scopedItems, today]);

  const filteredItems = useMemo(() => {
    return scopedItems.filter((item) => {
      const flags = getAttentionFlags(item, today);
      if (reasonFilter === 'overdue' && !flags.isOverdue) return false;
      if (reasonFilter === 'blocked' && !flags.isBlocked) return false;
      if (reasonFilter === 'urgent' && !flags.isUrgent) return false;
      if (reasonFilter === 'todo' && item.status !== 'todo') return false;
      return true;
    });
  }, [scopedItems, today, reasonFilter]);

  const clientCount = useMemo(
    () => new Set(attentionItems.map((item) => item.client)).size,
    [attentionItems]
  );

  const hasActiveFilters =
    reasonFilter !== 'all' || clientFilter !== 'All' || ownerFilter !== 'All';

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

  const tabs = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'overdue', label: `Overdue (${counts.overdue})` },
    { key: 'blocked', label: `Blocked (${counts.blocked})` },
    { key: 'urgent', label: `Urgent (${counts.urgent})` },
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
            <div className="body-eyebrow text-uppercase">Production · Triage</div>
            <h1 className="body-title text-start m-0">Needs Attention</h1>
            <p className="subtitle mb-0 mt-1">
              {attentionItems.length} items across {clientCount} clients requiring immediate follow-up
            </p>
          </div>
          <div className="small text-muted">
            Today: <strong style={{ color: COLORS.ink }}>{formatDueDate(today)}</strong>
          </div>
        </header>

        {/* Filter Controls */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex flex-wrap align-items-center gap-2" role="tablist" aria-label="Attention category filters">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={reasonFilter === tab.key}
                className={`attention-page-tab ${
                  reasonFilter === tab.key ? 'is-active' : ''
                }`}
                onClick={() => setReasonFilter(tab.key)}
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
                  setReasonFilter('all');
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

        {/* Full Needs Attention Table */}
        <section className="attention-box" aria-label="All Needs Attention items">
          <div className="attention-box__header px-3 py-2 px-md-4 py-md-3">
            <div className="attention-box__title-group">
              <span className="attention-box__indicator" aria-hidden="true">
                <span className="attention-box__indicator-dot" />
              </span>
              <h2 className="attention-box__title">Needs Attention</h2>
              <span className="attention-box__count">({filteredItems.length})</span>
            </div>

            <span className="small text-muted d-none d-sm-inline">
              Click any row to inspect owner &amp; client details
            </span>
          </div>

          <RenderAttentionData
            items={filteredItems}
            today={today}
            peopleMap={peopleMap}
            showReasonTags
            onSelectItem={setSelectedItem}
            emptyTitle={
              hasActiveFilters
                ? 'No matching attention items'
                : onRestoreData
                  ? 'No attention items yet'
                  : 'No work items currently need attention.'
            }
            emptyDescription={
              hasActiveFilters
                ? 'No attention items match the selected filters.'
                : onRestoreData
                  ? 'Switch back to Normal data to inspect overdue, blocked, and urgent items.'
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
                  setReasonFilter('all');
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

export default AttentionPage;
