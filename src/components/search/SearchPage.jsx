import { useMemo, useState } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import COLORS from '../../styles/colors';
import {
  ArrowRightIcon,
  BackArrowIcon,
  SearchIcon,
} from '../../icons/icons';
import {
  buildPeopleAndClientMaps,
  formatDueDate,
} from '../../utils/attentionUtils';
import { buildSearchIndex, rankSearchResults } from '../../utils/searchUtils';
import RenderAttentionData from '../attention-box/RenderAttentionData';
import WorkItemDetailDrawer from '../common/WorkItemDetailDrawer';
import EmptyState from '../common/EmptyState';
import Search from './Search';
import '../attention-box/AttentionBox.css';
import '../overview/ClientWorkloadPage.css';
import './search.css';

const QUICK_SUGGESTIONS = [
  'Sunrise Foods',
  'Bloom Skincare',
  'Kestrel Motors',
  'urgent',
  'blocked',
  'Shoot Prep',
  'Edit Feedback',
];

/**
 * Full-page Search view with centered bi-directional expanding autocomplete bar
 * and live categorized results across deliverables, clients, and team members.
 */
const SearchPage = ({
  workData = workItems,
  peopleData = peopleAndClients,
  backLabel = 'Back to Overview',
  focusTick = 0,
  onBack,
  onOpenClientInMain,
  onRestoreData,
}) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [selectedWorkItem, setSelectedWorkItem] = useState(null);

  const items = workData?.items ?? [];
  const today = workData?.today ?? '';
  const clients = peopleData?.clients ?? [];
  const people = peopleData?.people ?? [];

  const { peopleMap, clientsMap } = useMemo(
    () => buildPeopleAndClientMaps(peopleData),
    [peopleData]
  );

  const indexedData = useMemo(
    () => buildSearchIndex(workData, peopleData),
    [workData, peopleData]
  );

  const trimmedQuery = query.trim();

  const { clientEntries, personEntries, workEntries } = useMemo(() => {
    const allClients = indexedData.filter((e) => e.category === 'Client');
    const allPeople = indexedData.filter((e) => e.category === 'Person');

    if (selectedEntity?.category === 'Client') {
      const clientName = selectedEntity.raw.name;
      return {
        clientEntries: allClients.filter((e) => e.raw.name === clientName),
        personEntries: [],
        workEntries: items
          .filter((item) => item.client === clientName)
          .map((item) => ({ key: `work-${item.id}`, raw: item })),
      };
    }

    if (selectedEntity?.category === 'Person') {
      const initials = selectedEntity.raw.initials;
      return {
        clientEntries: [],
        personEntries: allPeople.filter((e) => e.raw.initials === initials),
        workEntries: items
          .filter((item) => (item.owners ?? []).includes(initials))
          .map((item) => ({ key: `work-${item.id}`, raw: item })),
      };
    }

    if (!trimmedQuery) {
      return {
        clientEntries: [],
        personEntries: [],
        workEntries: [],
      };
    }

    const ranked = rankSearchResults(indexedData, trimmedQuery);
    return {
      clientEntries: ranked.filter((e) => e.category === 'Client'),
      personEntries: ranked.filter((e) => e.category === 'Person'),
      workEntries: ranked.filter((e) => e.category === 'Work Item'),
    };
  }, [indexedData, items, selectedEntity, trimmedQuery]);

  const workResultItems = useMemo(
    () => workEntries.map((e) => e.raw),
    [workEntries]
  );

  const totalMatches =
    clientEntries.length + personEntries.length + workResultItems.length;

  const tabs = [
    { key: 'all', label: `All (${totalMatches})` },
    { key: 'work', label: `Work Items (${workResultItems.length})` },
    { key: 'clients', label: `Clients (${clientEntries.length})` },
    { key: 'people', label: `People (${personEntries.length})` },
  ];

  const handleQueryChange = (next) => {
    setQuery(next);
    setSelectedEntity(null);
    if (!next.trim()) {
      setActiveTab('all');
    }
  };

  const handleSelectAutocomplete = (entry) => {
    setSelectedEntity(entry);
    if (entry.category === 'Work Item') {
      setSelectedWorkItem(entry.raw);
      setActiveTab('all');
    } else if (entry.category === 'Client' || entry.category === 'Person') {
      setSelectedWorkItem(null);
      setActiveTab('all');
    }
  };

  const handleReset = () => {
    setQuery('');
    setSelectedEntity(null);
    setSelectedWorkItem(null);
    setActiveTab('all');
  };

  const isBrowseMode = !trimmedQuery && !selectedEntity;

  return (
    <main
      className="main flex-grow-1 body-surface p-3 p-md-4 p-lg-5"
      style={{ backgroundColor: COLORS.page }}
    >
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
            <div className="body-eyebrow text-uppercase">Workspace Search</div>
            <h1 className="body-title text-start m-0">Search</h1>
            <p className="subtitle mb-0 mt-1">
              {items.length} deliverables · {clients.length} clients ·{' '}
              {people.length} people
            </p>
          </div>
          <div className="small text-muted">
            Today:{' '}
            <strong style={{ color: COLORS.ink }}>
              {formatDueDate(today)}
            </strong>
          </div>
        </header>

        {/* Centered search bar expanding outward to both sides */}
        <section className="mb-4" aria-label="Autocomplete search">
          <div className="search-expand-stage">
            <div key={focusTick} className="search-expand-shell">
              <Search
                mode="autocomplete"
                variant="hero"
                autoFocus
                focusTick={focusTick}
                indexedData={indexedData}
                value={query}
                onValueChange={handleQueryChange}
                onSelect={handleSelectAutocomplete}
                placeholder="Search deliverables, IDs, clients, brands, or team..."
              />
            </div>
          </div>

          {isBrowseMode && items.length > 0 && (
            <div className="d-flex flex-wrap justify-content-center align-items-center gap-2 mt-3 search-page-results-fade">
              <span className="small text-muted">Try:</span>
              {QUICK_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="search-chip-btn"
                  onClick={() => {
                    setQuery(suggestion);
                    setSelectedEntity(null);
                    setActiveTab('all');
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="search-page-results-fade">
          <WorkItemDetailDrawer
            item={selectedWorkItem}
            today={today}
            peopleMap={peopleMap}
            clientsMap={clientsMap}
            onClose={() => setSelectedWorkItem(null)}
          />

          {isBrowseMode ? (
            <section className="attention-box client-workload-table-box">
              {items.length === 0 && clients.length === 0 && people.length === 0 ? (
                <EmptyState
                  title="No workspace data to search"
                  description="There are currently no deliverables, clients, or team members indexed."
                  actionLabel={onRestoreData ? 'Load normal data' : undefined}
                  onAction={onRestoreData}
                />
              ) : (
                <EmptyState
                  icon={<SearchIcon />}
                  title="Type to search workspace data"
                  description="Search across work item IDs, titles, statuses, priorities, clients, brands, and team members."
                />
              )}
            </section>
          ) : (
            <>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div
                  className="d-flex flex-wrap align-items-center gap-2"
                  role="tablist"
                  aria-label="Search result categories"
                >
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.key}
                      className={`attention-page-tab client-workload-tab ${activeTab === tab.key ? 'is-active' : ''
                        }`}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none text-muted"
                  onClick={handleReset}
                >
                  Reset
                </button>
              </div>

              {totalMatches === 0 && (
                <section className="attention-box client-workload-table-box">
                  <EmptyState
                    icon={<SearchIcon />}
                    title="No results found"
                    description={`No deliverables, clients, or people matched "${trimmedQuery}".`}
                    actionLabel="Clear search"
                    onAction={handleReset}
                  />
                </section>
              )}

              {(activeTab === 'all' || activeTab === 'clients') &&
                clientEntries.length > 0 && (
                  <section className="mb-4" aria-label="Matching clients">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <h2 className="workload-card__title m-0">
                        Matching Clients ({clientEntries.length})
                      </h2>
                    </div>

                    <div className="row g-3">
                      {clientEntries.map((entry) => {
                        const client = entry.raw;
                        const isSelected = selectedEntity?.key === entry.key;

                        return (
                          <div key={entry.key} className="col-12 col-sm-6 col-lg-4">
                            <div
                              role="button"
                              tabIndex={0}
                              aria-pressed={isSelected}
                              className={`search-entity-card h-100 d-flex flex-column justify-content-between ${isSelected ? 'is-selected' : ''
                                }`}
                              onClick={() => {
                                setSelectedEntity(entry);
                                setQuery(client.name);
                                setSelectedWorkItem(null);
                                setActiveTab('all');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedEntity(entry);
                                  setQuery(client.name);
                                  setSelectedWorkItem(null);
                                  setActiveTab('all');
                                }
                              }}
                            >
                              <div>
                                <div className="d-flex justify-content-between align-items-start gap-2">
                                  <div className="client-workload-card__name">
                                    {client.name}
                                  </div>
                                  <span className="badge rounded-pill search-badge search-badge--client">
                                    {entry.count} items
                                  </span>
                                </div>
                                <div className="client-workload-card__brands mt-1">
                                  {(client.brands ?? []).join(' · ')}
                                </div>
                              </div>

                              <div className="d-flex justify-content-end mt-3 pt-2 client-workload-card__footer">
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
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

              {(activeTab === 'all' || activeTab === 'people') &&
                personEntries.length > 0 && (
                  <section className="mb-4" aria-label="Matching team members">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <h2 className="workload-card__title m-0">
                        Matching People ({personEntries.length})
                      </h2>
                    </div>

                    <div className="row g-3">
                      {personEntries.map((entry) => {
                        const person = entry.raw;
                        const isSelected = selectedEntity?.key === entry.key;

                        return (
                          <div key={entry.key} className="col-12 col-sm-6 col-lg-4">
                            <div
                              role="button"
                              tabIndex={0}
                              aria-pressed={isSelected}
                              className={`search-entity-card d-flex align-items-center justify-content-between gap-3 ${isSelected ? 'is-selected' : ''
                                }`}
                              onClick={() => {
                                setSelectedEntity(entry);
                                setQuery(person.name);
                                setSelectedWorkItem(null);
                                setActiveTab('all');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedEntity(entry);
                                  setQuery(person.name);
                                  setSelectedWorkItem(null);
                                  setActiveTab('all');
                                }
                              }}
                            >
                              <div className="d-flex align-items-center gap-2 min-w-0">
                                <span className="client-workload-owner-chip flex-shrink-0">
                                  {person.initials}
                                </span>
                                <div className="min-w-0">
                                  <div className="client-workload-card__name text-truncate">
                                    {person.name}
                                  </div>
                                  <div className="client-workload-card__brands text-truncate">
                                    {person.role}
                                  </div>
                                </div>
                              </div>

                              <span className="badge rounded-pill search-badge search-badge--people flex-shrink-0">
                                {entry.count} tasks
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

              {(activeTab === 'all' || activeTab === 'work') &&
                workResultItems.length > 0 && (
                  <section
                    className="attention-box client-workload-table-box"
                    aria-label="Matching deliverables"
                  >
                    <div className="attention-box__header px-3 py-2 px-md-4 py-md-3 client-workload-table-header">
                      <div className="attention-box__title-group">
                        <span className="workload-card__icon d-inline-flex align-items-center">
                          <SearchIcon />
                        </span>
                        <h2 className="attention-box__title client-workload-table-title">
                          Deliverables
                        </h2>
                        <span className="attention-box__count">
                          ({workResultItems.length})
                        </span>
                      </div>

                      <span className="small text-muted d-none d-md-inline">
                        Click any row to inspect details
                      </span>
                    </div>

                    <RenderAttentionData
                      items={workResultItems}
                      today={today}
                      peopleMap={peopleMap}
                      clientsMap={clientsMap}
                      onSelectItem={(item) => setSelectedWorkItem(item)}
                    />
                  </section>
                )}
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default SearchPage;

