import { useEffect, useState } from 'react';
import peopleAndClients from '../../../data/people-and-clients.json';
import { CloseIcon } from '../../icons/icons';
import { INTERNAL_NAV_LINKS } from '../../utils/attentionUtils';

const PRODUCTION_LINKS = ['Overview', 'All work', 'Shoots', 'Post', 'Deliveries'];
const CLIENT_LINKS = peopleAndClients.clients.map((client) => client.name);

const Sidebar = ({ activeItem, onSelect, isOpen = false, onClose }) => {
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
        className={`sidebar offcanvas-lg offcanvas-start sticky-lg-top min-vh-100${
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

        <nav aria-label="Workspace navigation">
          <p className="nav-label">Production</p>
          {PRODUCTION_LINKS.map((label) => renderLink(label, false))}

          <p className="nav-label">Clients</p>
          <div id="client-links">
            {CLIENT_LINKS.map((label) => renderLink(label, false))}
          </div>

          <p className="nav-label">Internal</p>
          {INTERNAL_NAV_LINKS.map((label) => renderLink(label, true))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
