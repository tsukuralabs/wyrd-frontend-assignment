import { useEffect, useMemo, useRef, useState } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import Search from '../search/Search';
import OverviewGrid from '../overview/OverviewGrid';
import ClientWorkloadOverview from '../overview/ClientWorkloadOverview';
import AttentionBox from '../attention-box/AttentionBox';
import InProgressBox from '../in-progress-box/InProgressBox';
import OnTrackBox from '../on-track-box/OnTrackBox';
import CompletedBox from '../completed-box/CompletedBox';
import GroupedWorkBoxes from './GroupedWorkBoxes';
import FilterButton from '../buttons/FilterButton';
import FilterPills from '../buttons/FilterPills';
import FiltersMenu from '../buttons/FiltersMenu';
import COLORS from '../../styles/colors';
import { StrokeChevronDownIcon } from '../../icons/icons';
import {
  filterMainWorkItems,
  getDoneItems,
  getNavScopedData,
} from '../../utils/attentionUtils';
import './Body.css';

const GROUP_OPTIONS = ['Priority', 'Status', 'Client', 'Due Date'];

const Body = ({
  activeNav,
  hideDone: controlledHideDone,
  onToggleHideDone,
  selectedClient: controlledSelectedClient,
  onSelectClient,
  mobileSearchOpen = false,
  onOpenOverview,
  onViewAllAttention,
  onSelectAttentionItem,
  onViewAllInProgress,
  onSelectInProgressItem,
  onViewAllOnTrack,
  onSelectOnTrackItem,
  onViewAllCompleted,
  onSelectCompletedItem,
}) => {
  const [groupBy, setGroupBy] = useState('Priority');
  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [internalHideDone, setInternalHideDone] = useState(true);
  const hideDone = controlledHideDone ?? internalHideDone;
  const setHideDone = onToggleHideDone ?? setInternalHideDone;
  const [selectedItem, setSelectedItem] = useState(null);
  const [internalSelectedClient, setInternalSelectedClient] = useState(null);
  const selectedClient =
    controlledSelectedClient !== undefined
      ? controlledSelectedClient
      : internalSelectedClient;
  const setSelectedClient = onSelectClient ?? setInternalSelectedClient;
  const [statusFilter, setStatusFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [quickFilter, setQuickFilter] = useState(null);
  const [moreFilters, setMoreFilters] = useState({
    type: 'All',
    brand: 'All',
    priority: 'All',
  });

  const navScoped = useMemo(
    () => getNavScopedData(workItems.items, activeNav, peopleAndClients),
    [activeNav]
  );

  useEffect(() => {
    setStatusFilter('all');
    setOwnerFilter('All');
    setQuickFilter(null);
    setSelectedItem(null);
    setMoreFilters({ type: 'All', brand: 'All', priority: 'All' });
  }, [activeNav]);

  const { clientNames, ownerInitials, itemTypes, brandNames } = useMemo(() => {
    const activeClientName =
      navScoped.scopeType === 'client' ? activeNav : selectedClient;
    const activeClients = activeClientName
      ? peopleAndClients.clients.filter((c) => c.name === activeClientName)
      : peopleAndClients.clients;

    return {
      clientNames: peopleAndClients.clients.map((c) => c.name),
      ownerInitials: peopleAndClients.people.map((p) => p.initials),
      brandNames: activeClients.flatMap((c) => c.brands),
      itemTypes: Array.from(
        new Set(navScoped.items.map((item) => item.type).filter(Boolean))
      ),
    };
  }, [navScoped, activeNav, selectedClient]);

  const pillScopedItems = useMemo(
    () =>
      filterMainWorkItems(navScoped.items, workItems.today, {
        status: statusFilter,
        client:
          navScoped.scopeType === 'client'
            ? activeNav
            : selectedClient ?? 'All',
        owner: ownerFilter,
        type: moreFilters.type,
        brand: moreFilters.brand,
        priority: moreFilters.priority,
      }),
    [
      navScoped,
      activeNav,
      statusFilter,
      selectedClient,
      ownerFilter,
      moreFilters,
    ]
  );

  const filteredItems = useMemo(
    () =>
      filterMainWorkItems(pillScopedItems, workItems.today, {
        quickFilter,
      }),
    [pillScopedItems, quickFilter]
  );

  const hasActiveFilters =
    statusFilter !== 'all' ||
    selectedClient !== null ||
    ownerFilter !== 'All' ||
    quickFilter !== null ||
    moreFilters.type !== 'All' ||
    moreFilters.brand !== 'All' ||
    moreFilters.priority !== 'All';

  const handleResetMainFilters = () => {
    setStatusFilter('all');
    setSelectedClient(null);
    setOwnerFilter('All');
    setQuickFilter(null);
    setMoreFilters({ type: 'All', brand: 'All', priority: 'All' });
  };

  const groupMenuRef = useRef(null);
  const doneCount = useMemo(
    () => getDoneItems(filteredItems).length,
    [filteredItems]
  );

  useEffect(() => {
    if (!groupMenuOpen) return;

    const handleClickOutside = (event) => {
      if (groupMenuRef.current && !groupMenuRef.current.contains(event.target)) {
        setGroupMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setGroupMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [groupMenuOpen]);

  const mobileClientCount = useMemo(
    () => new Set(navScoped.items.map((item) => item.client)).size,
    [navScoped.items]
  );

  const handleOverviewCardClick = (cardKey) => {
    const map = {
      overdue: 'overdue',
      blocked: 'blocked',
      urgent_high: 'urgent',
      in_progress: 'in_progress',
    };
    const target = map[cardKey];
    if (target) {
      setQuickFilter((prev) => (prev === target ? null : target));
    }
  };

  return (
    <main
      className="main flex-grow-1 body-surface p-3 p-md-4 p-lg-5"
      style={{ backgroundColor: COLORS.page }}
    >
      <div className="container-fluid p-0">
        {mobileSearchOpen && (
          <div className="d-md-none mb-3">
            <Search
              onSelect={(item, category) =>
                setSelectedItem({ item, category })
              }
            />
          </div>
        )}

        <header className="d-flex flex-column flex-lg-row justify-content-between align-items-stretch align-items-lg-center gap-2 gap-md-3 pb-2 pb-md-3">
          {/* Left: Eyebrow + Title */}
          <div>
            <div
              className="body-eyebrow text-uppercase"
              style={{ color: COLORS.muted }}
            >
              {navScoped.eyebrow}
            </div>
            <h1
              className="body-title text-start m-0"
              style={{ color: COLORS.ink }}
            >
              {activeNav}
            </h1>
            {navScoped.subtitle ? (
              <p className="subtitle mb-0 mt-1">{navScoped.subtitle}</p>
            ) : (
              <p
                className="d-md-none small mb-0 mt-1"
                style={{ color: COLORS.inkSoft }}
              >
                {navScoped.items.length} items across {mobileClientCount} clients
              </p>
            )}
          </div>

          {/* Right: Search + Group Dropdown + Hide Done Toggle (md+ desktop/tablet bar) */}
          <div className="d-none d-md-flex row g-2 align-items-center">
            <div className="col-12 col-md-auto body-search-slot">
              <Search
                onSelect={(item, category) =>
                  setSelectedItem({ item, category })
                }
              />
            </div>

            {/* Group By Dropdown */}
            <div ref={groupMenuRef} className="col-auto position-relative">
              <button
                type="button"
                className="body-pill-control body-group-btn"
                onClick={() => setGroupMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={groupMenuOpen}
              >
                <span>Group: {groupBy}</span>
                <StrokeChevronDownIcon />
              </button>

              {groupMenuOpen && (
                <ul
                  className="dropdown-menu dropdown-menu-start dropdown-menu-md-end show body-group-menu"
                  data-bs-popper="static"
                  role="menu"
                >
                  {GROUP_OPTIONS.map((option) => (
                    <li key={option} role="none">
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={groupBy === option}
                        className={`body-group-item ${
                          groupBy === option ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          setGroupBy(option);
                          setGroupMenuOpen(false);
                        }}
                      >
                        {option}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Hide Done Toggle Pill */}
            <div className="col-auto">
              <label
                htmlFor="hideDoneSwitch"
                className="body-pill-control body-done-pill"
              >
                <input
                  id="hideDoneSwitch"
                  className="body-toggle-switch"
                  type="checkbox"
                  role="switch"
                  checked={hideDone}
                  onChange={(e) => setHideDone(e.target.checked)}
                />
                <span>Hide Done ({doneCount})</span>
              </label>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <section className="mt-3">
          {selectedItem && (
            <div className="alert alert-light border small d-flex justify-content-between align-items-center">
              <span>
                Selected ({selectedItem.category}):{' '}
                <strong>
                  {selectedItem.item.title || selectedItem.item.name}
                </strong>
              </span>
              <button
                type="button"
                className="btn-close btn-sm"
                aria-label="Clear selection"
                onClick={() => setSelectedItem(null)}
              />
            </div>
          )}

          <div className="d-md-none">
            <OverviewGrid
              items={filteredItems}
              today={workItems.today}
              activeKey={
                quickFilter === 'urgent' ? 'urgent_high' : quickFilter
              }
              onCardClick={handleOverviewCardClick}
            />
          </div>

          {navScoped.scopeType !== 'client' && (
            <ClientWorkloadOverview
              items={navScoped.items}
              today={workItems.today}
              selectedClient={selectedClient}
              onSelectClient={(clientName) =>
                setSelectedClient(selectedClient === clientName ? null : clientName)
              }
              onViewDetails={onOpenOverview}
            />
          )}

          <div className="d-flex flex-column flex-md-row justify-content-between align-items-stretch align-items-md-center gap-2 my-3">
            <div
              className={`d-flex flex-nowrap flex-md-wrap align-items-center gap-2 pb-1 pb-md-0 ${
                filterDropdownOpen ? 'flex-wrap' : 'overflow-x-auto'
              }`}
            >
              <FilterButton
                status={statusFilter}
                client={selectedClient ?? 'All'}
                owner={ownerFilter}
                clients={clientNames}
                owners={ownerInitials}
                showClientFilter={navScoped.scopeType !== 'client'}
                onOpenChange={setFilterDropdownOpen}
                onStatusChange={setStatusFilter}
                onClientChange={(client) => {
                  const nextClient = client === 'All' ? null : client;
                  setSelectedClient(nextClient);
                  if (nextClient) {
                    const allowedBrands =
                      peopleAndClients.clients.find((c) => c.name === nextClient)
                        ?.brands ?? [];
                    if (
                      moreFilters.brand !== 'All' &&
                      !allowedBrands.includes(moreFilters.brand)
                    ) {
                      setMoreFilters((prev) => ({ ...prev, brand: 'All' }));
                    }
                  }
                }}
                onOwnerChange={setOwnerFilter}
              />

              <FilterPills
                items={pillScopedItems}
                today={workItems.today}
                activeQuickFilter={quickFilter}
                onSelectQuickFilter={setQuickFilter}
              />
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none text-muted"
                  onClick={handleResetMainFilters}
                >
                  Reset
                </button>
              )}

              <FiltersMenu
                types={itemTypes}
                brands={brandNames}
                selectedType={moreFilters.type}
                selectedBrand={moreFilters.brand}
                selectedPriority={moreFilters.priority}
                onChange={(patch) =>
                  setMoreFilters((prev) => ({ ...prev, ...patch }))
                }
                onReset={() =>
                  setMoreFilters({ type: 'All', brand: 'All', priority: 'All' })
                }
              />
            </div>
          </div>

          {groupBy === 'Priority' ? (
            <>
              <AttentionBox
                items={filteredItems}
                today={workItems.today}
                emptyMessage={
                  hasActiveFilters
                    ? 'No attention items match the selected filters.'
                    : undefined
                }
                onViewAll={onViewAllAttention}
                onSelectItem={onSelectAttentionItem}
              />

              <InProgressBox
                items={filteredItems}
                today={workItems.today}
                emptyMessage={
                  hasActiveFilters
                    ? 'No in-progress items match the selected filters.'
                    : undefined
                }
                onViewAll={onViewAllInProgress}
                onSelectItem={onSelectInProgressItem}
              />

              <OnTrackBox
                items={filteredItems}
                today={workItems.today}
                emptyMessage={
                  hasActiveFilters
                    ? 'No on-track items match the selected filters.'
                    : undefined
                }
                onViewAll={onViewAllOnTrack}
                onSelectItem={onSelectOnTrackItem}
              />

              {!hideDone && (
                <CompletedBox
                  items={filteredItems}
                  today={workItems.today}
                  emptyMessage={
                    hasActiveFilters
                      ? 'No completed items match the selected filters.'
                      : undefined
                  }
                  onViewAll={onViewAllCompleted}
                  onSelectItem={onSelectCompletedItem}
                />
              )}
            </>
          ) : (
            <GroupedWorkBoxes
              items={filteredItems}
              today={workItems.today}
              groupBy={groupBy}
              hideDone={hideDone}
            />
          )}
        </section>
      </div>
    </main>
  );
};

export default Body;
