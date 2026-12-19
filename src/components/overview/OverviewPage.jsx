import { useMemo, useState } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import {
  buildPeopleAndClientMaps,
  filterByClientAndOwner,
  formatDueDate,
  getAttentionFlags,
  getClientWorkloadStats,
} from '../../utils/attentionUtils';
import { ArrowRightIcon, BarChartIcon } from '../../icons/icons';
import Search from '../search/Search';
import ThemedSelect from '../common/ThemedSelect';
import WorkItemDetailDrawer from '../common/WorkItemDetailDrawer';
import EmptyState from '../common/EmptyState';
import RenderAttentionData from '../attention-box/RenderAttentionData';
import OverviewGrid from './OverviewGrid';
import '../attention-box/AttentionBox.css';
import './ClientWorkloadPage.css';

/**
 * Default Overview page featuring KPI cards, ranked Client Workload Overview cards,
 * and a filterable deliverables breakdown.
 */
const OverviewPage = ({
  items = workItems.items,
  today = workItems.today,
  peopleData = peopleAndClients,
  initialClient = 'All',
  onOpenClientInMain,
  onOpenSearch,
  onRestoreData,
}) => {
  const [statusTab, setStatusTab] = useState('all');
  const [clientFilter, setClientFilter] = useState(initialClient);
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);

  const { peopleMap, clientsMap } = useMemo(
    () => buildPeopleAndClientMaps(peopleData),
    [peopleData]
  );

  const clientStats = useMemo(
    () => getClientWorkloadStats(items, today, peopleData),
    [items, today, peopleData]
  );

  const totalBrands = useMemo(
    () =>
      (peopleData.clients || []).reduce(
        (sum, c) => sum + (c.brands?.length ?? 0),
        0
      ),
    [peopleData]
  );

  const scopedItems = useMemo(
    () => filterByClientAndOwner(items, clientFilter, ownerFilter),
    [items, clientFilter, ownerFilter]
  );

  const counts = useMemo(() => {
    const map = {
      all: scopedItems.length,
      at_risk: 0,
      overdue: 0,
      blocked: 0,
      urgent: 0,
      in_progress: 0,
      todo: 0,
      done: 0,
    };

    for (const item of scopedItems) {
      const flags = getAttentionFlags(item, today);
      if (flags.needsAttention) map.at_risk += 1;
      if (flags.isOverdue) map.overdue += 1;
      if (flags.isBlocked) map.blocked += 1;
      if (flags.isUrgent) map.urgent += 1;
      if (item.status === 'in_progress') map.in_progress += 1;
      if (item.status === 'todo') map.todo += 1;
      if (item.status === 'done') map.done += 1;
    }

    return map;
  }, [scopedItems, today]);

  const filteredItems = useMemo(() => {
    return scopedItems.filter((item) => {
      const flags = getAttentionFlags(item, today);
      if (statusTab === 'at_risk' && !flags.needsAttention) return false;
      if (statusTab === 'overdue' && !flags.isOverdue) return false;
      if (statusTab === 'blocked' && !flags.isBlocked) return false;
      if (statusTab === 'urgent' && !flags.isUrgent) return false;
      if (statusTab === 'in_progress' && item.status !== 'in_progress') return false;
      if (statusTab === 'todo' && item.status !== 'todo') return false;
      if (statusTab === 'done' && item.status !== 'done') return false;
      return true;
    });
  }, [scopedItems, today, statusTab]);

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
    { key: 'at_risk', label: `At Risk (${counts.at_risk})` },
    { key: 'overdue', label: `Overdue (${counts.overdue})` },
    { key: 'blocked', label: `Blocked (${counts.blocked})` },
    { key: 'urgent', label: `Urgent (${counts.urgent})` },
    { key: 'in_progress', label: `In Progress (${counts.in_progress})` },
    { key: 'todo', label: `ToDo (${counts.todo})` },
    { key: 'done', label: `Done (${counts.done})` },
  ];

  return (
    <main className="main flex-grow-1 body-surface p-3 p-md-4 p-lg-5">
      <div className="container-fluid p-0">
        <header className="page-head pb-3 mb-4 d-flex flex-wrap justify-content-between align-items-end gap-3">
          <div>
            <div className="body-eyebrow text-uppercase">Production</div>
            <h1 className="body-title text-start m-0">Overview</h1>
            <p className="subtitle mb-0 mt-1">
              {clientStats.length} clients across {totalBrands} brands · {items.length} deliverables ranked by at-risk workload
            </p>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="d-none d-md-block search-trigger-slot">
              <Search mode="trigger" onOpenSearch={onOpenSearch} />
            </div>
            <div className="small text-muted">
              Today: <strong style={{ color: COLORS.ink }}>{formatDueDate(today)}</strong>
            </div>
          </div>
        </header>

        <OverviewGrid
          items={filteredItems}
          today={today}
          activeKey={statusTab === 'urgent' ? 'urgent_high' : statusTab}
          onCardClick={(cardKey) => {
            const map = {
              overdue: 'overdue',
              blocked: 'blocked',
              urgent_high: 'urgent',
              in_progress: 'in_progress',
            };
            const target = map[cardKey];
            if (target) {
              setStatusTab((prev) => (prev === target ? 'all' : target));
            }
          }}
        />

        {/* Client Workload Overview Horizontal Rail */}
        <section className="my-4" aria-label="Client Workload Overview">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="workload-card__icon d-inline-flex align-items-center">
                <BarChartIcon />
              </span>
              <h2 className="workload-card__title m-0">
                Client Workload Overview ({clientStats.length})
              </h2>
              {clientStats.length > 0 && (
                <span className="client-workload-rail__hint">
                  — scroll sideways
                </span>
              )}
            </div>
          </div>

          {clientStats.length === 0 ? (
            <EmptyState
              compact
              bordered
              title="No client workload data"
              description="There are no active clients or deliverables to summarize right now."
              actionLabel={onRestoreData ? 'Load normal data' : undefined}
              onAction={onRestoreData}
            />
          ) : (
            <div className="d-flex flex-nowrap overflow-x-auto gap-3 pt-1 pb-2 client-workload-rail">
            {clientStats.map((client) => {
              const isSelected = clientFilter === client.name;
              const riskTone =
                client.atRisk >= 4
                  ? 'danger'
                  : client.atRisk > 0
                    ? 'warning'
                    : 'success';
              const visibleOwners = client.owners.slice(0, 3);
              const extraOwnerCount =
                client.owners.length - visibleOwners.length;

              return (
                <div
                  key={client.name}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  className={`client-workload-card client-workload-rail__card d-flex flex-column justify-content-between ${isSelected ? 'is-selected' : ''
                    }`}
                  onClick={() =>
                    setClientFilter(isSelected ? 'All' : client.name)
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setClientFilter(isSelected ? 'All' : client.name);
                    }
                  }}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="min-w-0">
                        <div
                          className="client-workload-card__name text-truncate"
                          title={client.name}
                        >
                          {client.name}
                        </div>
                        <div
                          className="client-workload-card__brands text-truncate"
                          title={client.brands.join(' · ')}
                        >
                          {client.brands.join(' · ')}
                        </div>
                      </div>

                      <span
                        className={`client-workload-card__risk client-workload-card__risk--${riskTone} flex-shrink-0`}
                      >
                        {client.atRisk > 0
                          ? `${client.atRisk} at risk`
                          : 'On track'}
                      </span>
                    </div>

                    <div className="row g-1 client-workload-metrics">
                      <div className="col-3">
                        <div className="client-workload-metric__label">Overdue</div>
                        <div
                          className={`client-workload-metric__value ${client.overdue > 0 ? 'is-danger' : ''
                            }`}
                        >
                          {client.overdue}
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="client-workload-metric__label">Blocked</div>
                        <div
                          className={`client-workload-metric__value ${client.blocked > 0 ? 'is-warning' : ''
                            }`}
                        >
                          {client.blocked}
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="client-workload-metric__label">Urgent</div>
                        <div
                          className={`client-workload-metric__value ${client.urgent > 0 ? 'is-danger' : ''
                            }`}
                        >
                          {client.urgent}
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="client-workload-metric__label">Done</div>
                        <div className="client-workload-metric__value is-success">
                          {client.done}/{client.total}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center gap-2 mt-2 pt-2 client-workload-card__footer">
                    <div
                      className="d-flex flex-nowrap align-items-center gap-1 overflow-hidden"
                      title={client.owners
                        .map((o) => `${o.initials} — ${o.name} (${o.role})`)
                        .join(', ')}
                    >
                      {visibleOwners.map((owner) => (
                        <span
                          key={owner.initials}
                          className="client-workload-owner-chip"
                          title={`${owner.name} (${owner.role})`}
                        >
                          {owner.initials}
                        </span>
                      ))}
                      {extraOwnerCount > 0 && (
                        <span className="client-workload-owner-chip">
                          +{extraOwnerCount}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="client-workload-drill-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenClientInMain?.(client.name);
                      }}
                    >
                      <span>Open in All work</span>
                      <ArrowRightIcon />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </section>

        {/* Filter Controls */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div
            className="d-flex flex-wrap align-items-center gap-2"
            role="tablist"
            aria-label="Overview item filters"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusTab === tab.key}
                className={`attention-page-tab client-workload-tab ${statusTab === tab.key ? 'is-active' : ''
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

        {/* Client Deliverables Table */}
        <section
          className="attention-box client-workload-table-box"
          aria-label="Client deliverables"
        >
          <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 client-workload-table-header">
            <div className="attention-box__title-group">
              <span className="workload-card__icon d-inline-flex align-items-center">
                <BarChartIcon />
              </span>
              <h2 className="attention-box__title client-workload-table-title">
                {clientFilter === 'All' ? 'All Client Deliverables' : clientFilter}
              </h2>
              <span className="attention-box__count">({filteredItems.length})</span>
            </div>

            <span className="small text-muted d-none d-sm-inline">
              Click any card above to filter or any row to inspect details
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
                ? 'No matching deliverables'
                : onRestoreData
                  ? 'No deliverables yet'
                  : 'No deliverables available'
            }
            emptyDescription={
              hasActiveFilters
                ? 'No deliverables match the selected filters.'
                : onRestoreData
                  ? 'Switch back to Normal data to populate the overview.'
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

export default OverviewPage;
