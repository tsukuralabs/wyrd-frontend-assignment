import { useEffect, useState } from 'react';
import Sidebar from './components/sidebar/Sidebar';
import Body from './components/body/Body';
import AttentionPage from './components/attention-box/AttentionPage';
import InProgressPage from './components/in-progress-box/InProgressPage';
import OnTrackPage from './components/on-track-box/OnTrackPage';
import CompletedPage from './components/completed-box/CompletedPage';
import OverviewPage from './components/overview/OverviewPage';

const getPageFromHash = () => {
  if (window.location.hash === '#needs-attention') return 'needs-attention';
  if (window.location.hash === '#in-progress') return 'in-progress';
  if (window.location.hash === '#on-track') return 'on-track';
  if (window.location.hash === '#completed') return 'completed';
  return 'main';
};

const App = () => {
  const [activeNav, setActiveNav] = useState('Overview');
  const [hideDone, setHideDone] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [focusedItem, setFocusedItem] = useState(null);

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
    setActiveNav(label);
    setFocusedItem(null);
    setActivePage('main');
    clearHash();
  };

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

  return (
    <div className="d-flex w-100 min-vh-100">
      <Sidebar activeItem={activeNav} onSelect={handleSelectNav} />
      {activePage === 'needs-attention' ? (
        <AttentionPage
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activePage === 'in-progress' ? (
        <InProgressPage
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activePage === 'on-track' ? (
        <OnTrackPage
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activePage === 'completed' ? (
        <CompletedPage
          initialSelectedItem={focusedItem}
          onBack={handleBackToMain}
        />
      ) : activeNav === 'Overview' ? (
        <OverviewPage
          initialClient={selectedClient ?? 'All'}
          onOpenClientInMain={handleOpenClientInMain}
        />
      ) : (
        <Body
          activeNav={activeNav}
          hideDone={hideDone}
          onToggleHideDone={setHideDone}
          selectedClient={selectedClient}
          onSelectClient={setSelectedClient}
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