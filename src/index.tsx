import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ComparePage from './components/ComparePage/ComparePage';
import Header from './components/Header/Header';
import Tabs from './components/Tabs/Tabs';
import TeamPage from './components/TeamPage/TeamPage';
import type { TabItem } from './components/Tabs/Tabs';
import XpPage from './components/XpPage/XpPage';
import type { TabId } from './utils/types';
import { TABS, tabFromHash } from './utils/utils';
import './global.css';
import styles from './index.module.css';

const PAGES: Record<TabId, JSX.Element> = {
  comparar: <ComparePage />,
  xp: <XpPage />,
  time: <TeamPage />,
};

const TAB_ITEMS: TabItem<TabId>[] = TABS.map((tab) => ({ ...tab, content: PAGES[tab.id] }));

const App = () => {
  const [activeTab, setActiveTab] = useState<TabId>(() => tabFromHash(window.location.hash));

  // A aba fica na URL (#comparar, #xp): recarregar volta para ela, e o link abre direto nela.
  useEffect(() => {
    const syncFromHash = () => setActiveTab(tabFromHash(window.location.hash));
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const changeTab = (id: TabId) => {
    setActiveTab(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <main className={styles.main}>
      <Header />
      <Tabs label="Ferramentas" tabs={TAB_ITEMS} activeId={activeTab} onChange={changeTab} />
    </main>
  );
};

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Elemento #root não encontrado no index.html');

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
