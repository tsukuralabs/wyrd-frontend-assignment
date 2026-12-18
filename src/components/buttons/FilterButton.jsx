import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from '../../icons/icons';
import './FilterBar.css';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'client_review', label: 'Client Review' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'done', label: 'Done' },
];

const FilterButton = ({
  status = 'all',
  client = 'All',
  owner = 'All',
  clients = [],
  owners = [],
  showClientFilter = true,
  onStatusChange,
  onClientChange,
  onOwnerChange,
  onOpenChange,
}) => {
  const [openMenu, setOpenMenu] = useState(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    onOpenChange?.(openMenu !== null);
  }, [openMenu, onOpenChange]);

  useEffect(() => {
    const closeOnOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const activeStatusLabel =
    STATUS_OPTIONS.find((opt) => opt.value === status)?.label || 'All';

  const toggle = (name) =>
    setOpenMenu((prev) => (prev === name ? null : name));

  return (
    <div
      ref={wrapperRef}
      className="d-flex flex-nowrap flex-md-wrap align-items-center gap-2 flex-shrink-0"
    >
      {/* Status / All Dropdown (Green Primary Pill) */}
      <div className="position-relative">
        <button
          type="button"
          className="btn filter-pill filter-pill--primary rounded-pill d-inline-flex align-items-center gap-2"
          onClick={() => toggle('status')}
          aria-expanded={openMenu === 'status'}
        >
          <span>{activeStatusLabel}</span>
          <ChevronDown />
        </button>

        {openMenu === 'status' && (
          <ul className="filter-menu" role="menu">
            {STATUS_OPTIONS.map((opt) => (
              <li key={opt.value} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={status === opt.value}
                  className={`filter-menu__item ${
                    status === opt.value ? 'is-selected' : ''
                  }`}
                  onClick={() => {
                    onStatusChange?.(opt.value);
                    setOpenMenu(null);
                  }}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Client Dropdown */}
      {showClientFilter && (
        <div className="position-relative">
          <button
            type="button"
            className={`btn filter-pill rounded-pill d-inline-flex align-items-center gap-2 ${
              client !== 'All' ? 'filter-pill--selected' : ''
            }`}
            onClick={() => toggle('client')}
            aria-expanded={openMenu === 'client'}
          >
            <span>Client: {client}</span>
            <ChevronDown />
          </button>

          {openMenu === 'client' && (
            <ul className="filter-menu" role="menu">
              {['All', ...clients].map((c) => (
                <li key={c} role="none">
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={client === c}
                    className={`filter-menu__item ${
                      client === c ? 'is-selected' : ''
                    }`}
                    onClick={() => {
                      onClientChange?.(c);
                      setOpenMenu(null);
                    }}
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Owner Dropdown */}
      <div className="position-relative">
        <button
          type="button"
          className={`btn filter-pill rounded-pill d-inline-flex align-items-center gap-2 ${
            owner !== 'All' ? 'filter-pill--selected' : ''
          }`}
          onClick={() => toggle('owner')}
          aria-expanded={openMenu === 'owner'}
        >
          <span>Owner: {owner}</span>
          <ChevronDown />
        </button>

        {openMenu === 'owner' && (
          <ul className="filter-menu" role="menu">
            {['All', ...owners].map((o) => (
              <li key={o} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={owner === o}
                  className={`filter-menu__item ${
                    owner === o ? 'is-selected' : ''
                  }`}
                  onClick={() => {
                    onOwnerChange?.(o);
                    setOpenMenu(null);
                  }}
                >
                  {o}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default FilterButton;