import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import i18n from './i18n/i18n';
import ComparePage from './pages/Compare/ComparePage';
import Footer from './layout/Footer/Footer';
import Header from './layout/Header/Header';
import MarketPage from './pages/Market/MarketPage';
import Tabs from './components/Tabs/Tabs';
import TeamPage from './pages/Team/TeamPage';
import type { TabItem } from './components/Tabs/Tabs';
import XpPage from './pages/Xp/XpPage';
import type { TabId } from './utils/types';
import { TAB_IDS, tabFromHash } from './utils/utils';
import './styles/index.css';
import styles from './index.module.css';

const PAGES: Record<TabId, JSX.Element> = {
  comparar: <ComparePage />,
  xp: <XpPage />,
  time: <TeamPage />,
  mercado: <MarketPage />,
};

const App = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>(() => tabFromHash(window.location.hash));

  // A aba fica na URL (#comparar, #xp, #time, #mercado): recarregar volta para ela, e o link abre direto nela.
  useEffect(() => {
    const syncFromHash = () => setActiveTab(tabFromHash(window.location.hash));
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const changeTab = (id: TabId) => {
    setActiveTab(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  const tabItems: TabItem<TabId>[] = TAB_IDS.map((id) => ({ id, label: t(`tabs.${id}`), content: PAGES[id] }));

  return (
    <>
      <main className={styles.main}>
        <Header />
        <Tabs label={t('app.toolsLabel')} tabs={tabItems} activeId={activeTab} onChange={changeTab} />
      </main>
      <Footer />
    </>
  );
};

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error(i18n.t('app.rootMissing'));

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
