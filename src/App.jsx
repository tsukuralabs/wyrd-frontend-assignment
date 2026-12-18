import { useEffect, useMemo, useState } from 'react';
import workItems from '../data/work-items.json';
import peopleAndClients from '../data/people-and-clients.json';
import Sidebar from './components/sidebar/Sidebar';
import Body from './components/body/Body';
import AttentionPage from './components/attention-box/AttentionPage';
import InProgressPage from './components/in-progress-box/InProgressPage';
import OnTrackPage from './components/on-track-box/OnTrackPage';
import CompletedPage from './components/completed-box/CompletedPage';
import OverviewPage from './components/overview/OverviewPage';
import SearchPage from './components/search/SearchPage';
import ThemeToggle from './components/common/ThemeToggle';
import { MenuIcon, SearchIcon } from './icons/icons';
import COLORS, {
  applyThemeColors,
  getInitialTheme,
} from './styles/colors';
import {
  INTERNAL_NAV_LINKS,
  getNavScopedData,
} from './utils/attentionUtils';

const getPageFromHash = () => {
  if (window.location.hash === '#needs-attention') return 'needs-attention';
  if (window.location.hash === '#in-progress') return 'in-progress';
  if (window.location.hash === '#on-track') return 'on-track';
  if (window.location.hash === '#completed') return 'completed';
  if (window.location.hash === '#search') return 'search';
  return 'main';
};

const App = () => {
  const [theme, setTheme] = useState(getInitialTheme);
  const [activeNav, setActiveNav] = useState('Overview');
  const [hideDone, setHideDone] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [focusedItem, setFocusedItem] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocusTick, setSearchFocusTick] = useState(0);

  useEffect(() => {
    applyThemeColors(theme);
  }, [theme]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const clearHash = () => {
    if (window.location.hash) {
      window.history.pushState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  };

  const handleSelectNav = (label) => {
    if (INTERNAL_NAV_LINKS.includes(label)) return;
    setActiveNav(label);
    setSelectedClient(null);
    setFocusedItem(null);
    setActivePage('main');
    clearHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navScoped = useMemo(
    () => getNavScopedData(workItems.items, activeNav, peopleAndClients),
    [activeNav]
  );

  const handleOpenSubPage = (page, hash, item = null) => {
    setFocusedItem(item);
    setActivePage(page);
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToMain = () => {
    setFocusedItem(null);
    setActivePage('main');
    clearHash();
  };

  const handleOpenClientInMain = (clientName) => {
    setActiveNav('All work');
    setSelectedClient(clientName === 'All' ? null : clientName);
    setFocusedItem(null);
    setActivePage('main');
    clearHash();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearch = () => {
    setSearchFocusTick((prev) => prev + 1);
    handleOpenSubPage('search', '#search', null);
  };

  return (
    <div className="d-flex flex-column flex-lg-row w-100 min-vh-100">
      <header
        className="mobile-topbar d-md-none"
        style={{
          backgroundColor: COLORS.page,
          borderBottomColor: COLORS.rule,
        }}
      >
        <button
          type="button"
          className="mobile-brand-trigger d-inline-flex align-items-center gap-2"
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(true)}
          style={{ color: COLORS.ink }}
        >
          <MenuIcon />
          <span className="mobile-topbar__brand">Workspace</span>
        </button>

        <div className="d-flex align-items-center gap-2">
          <ThemeToggle theme={theme} onChangeTheme={setTheme} compact />

          <button
            type="button"
            className="mobile-icon-circle"
            aria-label="Open search"
            aria-expanded={activePage === 'search'}
            onClick={handleOpenSearch}
            style={{
              color: COLORS.ink,
              borderColor: COLORS.rule,
              backgroundColor: COLORS.sidebar,
            }}
          >
            <SearchIcon />
          </button>
        </div>
      </header>

      <header className="mobile-topbar d-none d-md-flex d-lg-none">
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(true)}
        >
          <MenuIcon />
        </button>
        <span className="mobile-topbar__brand">Workspace</span>
        <div className="d-flex align-items-center gap-2">
          <ThemeToggle theme={theme} onChangeTheme={setTheme} compact />
          <span className="mobile-topbar__pill text-truncate">{activeNav}</span>
        </div>
      </header>

      <Sidebar
        activeItem={activeNav}
        onSelect={handleSelectNav}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        theme={theme}
        onChangeTheme={setTheme}
      />
      {activePage === 'needs-attention' ? (
        <AttentionPage
          items={navScoped.items}
          backLabel={`Back to ${activeNav}`}
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activePage === 'in-progress' ? (
        <InProgressPage
          items={navScoped.items}
          backLabel={`Back to ${activeNav}`}
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activePage === 'on-track' ? (
        <OnTrackPage
          items={navScoped.items}
          backLabel={`Back to ${activeNav}`}
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activePage === 'completed' ? (
        <CompletedPage
          items={navScoped.items}
          backLabel={`Back to ${activeNav}`}
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activePage === 'search' ? (
        <SearchPage
          workData={workItems}
          peopleData={peopleAndClients}
          backLabel={`Back to ${activeNav}`}
          focusTick={searchFocusTick}
          onBack={handleBackToMain}
          onOpenClientInMain={handleOpenClientInMain}
        />
      ) : activeNav === 'Overview' ? (
        <OverviewPage
          initialClient={selectedClient ?? 'All'}
          onOpenClientInMain={handleOpenClientInMain}
          onOpenSearch={handleOpenSearch}
        />
      ) : (
        <Body
          activeNav={activeNav}
          hideDone={hideDone}
          onToggleHideDone={setHideDone}
          selectedClient={selectedClient}
          onSelectClient={setSelectedClient}
          onOpenSearch={handleOpenSearch}
          onOpenOverview={() => handleSelectNav('Overview')}
          onViewAllAttention={() =>
            handleOpenSubPage('needs-attention', '#needs-attention', null)
          }
          onSelectAttentionItem={(item) =>
            handleOpenSubPage('needs-attention', '#needs-attention', item)
          }
          onViewAllInProgress={() =>
            handleOpenSubPage('in-progress', '#in-progress', null)
          }
          onSelectInProgressItem={(item) =>
            handleOpenSubPage('in-progress', '#in-progress', item)
          }
          onViewAllOnTrack={() =>
            handleOpenSubPage('on-track', '#on-track', null)
          }
          onSelectOnTrackItem={(item) =>
            handleOpenSubPage('on-track', '#on-track', item)
          }
          onViewAllCompleted={() =>
            handleOpenSubPage('completed', '#completed', null)
          }
          onSelectCompletedItem={(item) =>
            handleOpenSubPage('completed', '#completed', item)
          }
        />
      )}
    </div>
  );
};

export default App;