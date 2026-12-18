import { useState, useRef, useEffect } from 'react';
import { ChevronDown, FunnelIcon } from '../../icons/icons';
import ThemedSelect from '../common/ThemedSelect';
import './FilterBar.css';

const FiltersMenu = ({
  types = [],
  brands = [],
  selectedType = 'All',
  selectedBrand = 'All',
  selectedPriority = 'All',
  onChange,
  onReset,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const closeOnOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const typeOptions = [
    { value: 'All', label: 'All types' },
    ...types.map((t) => ({ value: t, label: t })),
  ];

  const brandOptions = [
    { value: 'All', label: 'All brands' },
    ...brands.map((b) => ({ value: b, label: b })),
  ];

  const priorityOptions = [
    { value: 'All', label: 'All priorities' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'normal', label: 'Normal' },
    { value: 'low', label: 'Low' },
  ];

  const activeCount = [selectedType, selectedBrand, selectedPriority].filter(
    (v) => v !== 'All'
  ).length;

  return (
    <div
      ref={menuRef}
      className="more-filters-wrapper position-relative d-flex align-items-center"
    >
      <span className="filter-divider d-none d-md-inline-block me-3" aria-hidden="true" />

      <button
        type="button"
        className={`btn filter-pill rounded-pill d-inline-flex align-items-center gap-2 ${
          activeCount > 0 ? 'filter-pill--selected' : ''
        }`}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <FunnelIcon />
        <span>
          More Filters{activeCount > 0 ? ` (${activeCount})` : ''}
        </span>
        <ChevronDown />
      </button>

      {open && (
        <div
          className="dropdown-menu dropdown-menu-start dropdown-menu-md-end show p-3 more-filters-popover"
          data-bs-popper="static"
        >
          <div className="mb-2">
            <label className="more-filters-label">Type</label>
            <ThemedSelect
              ariaLabel="Filter by type"
              value={selectedType}
              options={typeOptions}
              onChange={(val) => onChange?.({ type: val })}
              variant="field"
              fullWidth
            />
          </div>

          <div className="mb-2">
            <label className="more-filters-label">Brand</label>
            <ThemedSelect
              ariaLabel="Filter by brand"
              value={selectedBrand}
              options={brandOptions}
              onChange={(val) => onChange?.({ brand: val })}
              variant="field"
              fullWidth
            />
          </div>

          <div className="mb-3">
            <label className="more-filters-label">Priority</label>
            <ThemedSelect
              ariaLabel="Filter by priority"
              value={selectedPriority}
              options={priorityOptions}
              onChange={(val) => onChange?.({ priority: val })}
              variant="field"
              fullWidth
            />
          </div>

          <div className="d-flex justify-content-between align-items-center">
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none more-filters-reset"
              onClick={() => {
                onReset?.();
                setOpen(false);
              }}
            >
              Reset
            </button>
            <button
              type="button"
              className="btn btn-sm filter-pill--primary rounded-pill px-3"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FiltersMenu;