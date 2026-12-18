import { useState } from 'react';
import peopleAndClients from '../../../data/people-and-clients.json';

const PRODUCTION_LINKS = ['Overview', 'All work', 'Shoots', 'Post', 'Deliveries'];
const INTERNAL_LINKS = ['Admin', 'Hiring'];
const CLIENT_LINKS = peopleAndClients.clients.map((client) => client.name);

const Sidebar = ({ activeItem, onSelect }) => {
  const [internalActive, setInternalActive] = useState('Overview');
  const currentActive = activeItem ?? internalActive;

  const handleSelect = (event, label) => {
    event.preventDefault();
    if (onSelect) {
      onSelect(label);
    } else {
      setInternalActive(label);
    }
  };

  const renderLink = (label) => {
    const isActive = currentActive === label;
    return (
      <a
        key={label}
        className={`nav-link${isActive ? ' is-active' : ''}`}
        href="#"
        aria-current={isActive ? 'page' : undefined}
        onClick={(event) => handleSelect(event, label)}
      >
        {label}
      </a>
    );
  };

  return (
    <aside className="sidebar">
      <div className="brand">Workspace</div>
      <nav aria-label="Workspace navigation">
        <p className="nav-label">Production</p>
        {PRODUCTION_LINKS.map(renderLink)}

        <p className="nav-label">Clients</p>
        <div id="client-links">{CLIENT_LINKS.map(renderLink)}</div>

        <p className="nav-label">Internal</p>
        {INTERNAL_LINKS.map(renderLink)}
      </nav>
    </aside>
  );
};

export default Sidebar;
