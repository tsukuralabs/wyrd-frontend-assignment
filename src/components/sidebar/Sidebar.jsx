import { useEffect, useState } from 'react';
import peopleAndClients from '../../../data/people-and-clients.json';
import { CloseIcon } from '../../icons/icons';
import { INTERNAL_NAV_LINKS } from '../../utils/attentionUtils';
import { DATA_STATES } from '../../utils/dataStateUtils';
import ThemeToggle from '../common/ThemeToggle';

const PRODUCTION_LINKS = ['Overview', 'All work', 'Shoots', 'Post', 'Deliveries'];
const CLIENT_LINKS = peopleAndClients.clients.map((client) => client.name);

const Sidebar = ({
  activeItem,
  onSelect,
  isOpen = false,
  onClose,
  theme = 'light',
  onChangeTheme,
  dataState = 'normal',
  onChangeDataState,
}) => {
  const [internalActive, setInternalActive] = useState('Overview');
  const currentActive = activeItem ?? internalActive;

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const handleSelect = (event, label) => {
    event.preventDefault();
    if (INTERNAL_NAV_LINKS.includes(label)) return;
    if (onSelect) {
      onSelect(label);
    } else {
      setInternalActive(label);
    }
    onClose?.();
  };

  const renderLink = (label, isDisabled = false) => {
    const isActive = !isDisabled && currentActive === label;
    return (
      <a
        key={label}
        className={`nav-link${isActive ? ' is-active' : ''}`}
        href="#"
        aria-current={isActive ? 'page' : undefined}
        aria-disabled={isDisabled ? 'true' : undefined}
        onClick={(event) => handleSelect(event, label)}
      >
        {label}
      </a>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          className="offcanvas-backdrop fade show d-lg-none"
          aria-hidden="true"
          onClick={() => onClose?.()}
        />
      )}

      <aside
        className={`sidebar offcanvas-lg offcanvas-start sticky-lg-top min-vh-100 d-flex flex-column${
          isOpen ? ' show' : ''
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="sidebar-brand-row">
          <div className="brand">Workspace</div>
          <button
            type="button"
            className="sidebar-close-btn d-lg-none"
            aria-label="Close navigation menu"
            onClick={() => onClose?.()}
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="flex-grow-1" aria-label="Workspace navigation">
          <p className="nav-label">Production</p>
          {PRODUCTION_LINKS.map((label) => renderLink(label, false))}

          <p className="nav-label">Clients</p>
          <div id="client-links">
            {CLIENT_LINKS.map((label) => renderLink(label, false))}
          </div>

          <p className="nav-label">Internal</p>
          {INTERNAL_NAV_LINKS.map((label) => renderLink(label, true))}
        </nav>

        <div className="pt-4 mt-4 border-top" style={{ borderColor: 'var(--rule)' }}>
          <p className="nav-label mb-2">Data state</p>
          <div
            className="theme-toggle theme-toggle--full mb-3"
            role="group"
            aria-label="Data state"
          >
            {DATA_STATES.map((state) => {
              const isActive = dataState === state.key;
              return (
                <button
                  key={state.key}
                  type="button"
                  className={`theme-toggle__btn ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => onChangeDataState?.(state.key)}
                >
                  <span>{state.label}</span>
                </button>
              );
            })}
          </div>

          <p className="nav-label mb-2">Theme</p>
          <ThemeToggle theme={theme} onChangeTheme={onChangeTheme} />
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
