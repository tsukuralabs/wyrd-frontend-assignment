import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from '../../icons/icons';
import './ThemedSelect.css';

/**
 * Reusable warm parchment/sage dropdown matching the Workspace page theme.
 */
const ThemedSelect = ({
  value,
  options = [],
  onChange,
  ariaLabel,
  prefix = '',
  variant = 'pill',
  align = 'left',
  fullWidth = false,
}) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : String(value ?? '');
  const isFiltered = options.length > 0 && value !== options[0].value;

  return (
    <div
      ref={wrapperRef}
      className={`themed-select position-relative ${fullWidth ? 'w-100' : ''}`}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`themed-select__trigger themed-select__trigger--${variant} ${
          isFiltered ? 'is-filtered' : ''
        } ${fullWidth ? 'w-100' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="text-truncate">
          {prefix ? `${prefix}${displayLabel}` : displayLabel}
        </span>
        <span className={`themed-select__chevron ${open ? 'is-open' : ''}`}>
          <ChevronDown />
        </span>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          data-bs-popper="static"
          className={`dropdown-menu show themed-select__menu ${
            align === 'right'
              ? 'dropdown-menu-start dropdown-menu-sm-end'
              : 'dropdown-menu-start'
          } ${fullWidth ? 'w-100' : ''}`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`themed-select__item ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => {
                    onChange?.(opt.value);
                    setOpen(false);
                  }}
                >
                  {opt.menuLabel || opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default ThemedSelect;
