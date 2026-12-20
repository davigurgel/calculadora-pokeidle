import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import CardList from './components/CardList/CardList';
import Controls from './components/Controls/Controls';
import Header from './components/Header/Header';
import Notes from './components/Notes/Notes';
import Results from './components/Results/Results';
import type { Card, Mode } from './utils/types';
import { compare, emptyCard } from './utils/utils';
import './global.css';
import styles from './index.module.css';

const App = () => {
  const [cards, setCards] = useState<Card[]>([emptyCard(), emptyCard(), emptyCard()]);
  const [mode, setMode] = useState<Mode>('pvp');
  const [levelInput, setLevelInput] = useState('1000');
  const [compress, setCompress] = useState(true);
  const level = Number(levelInput) || 0;
  const { entries, bestIndex, usePvp } = useMemo(
    () => compare(cards, mode, level, compress),
    [cards, mode, level, compress],
  );

  const updateCard = (cardIndex: number, patch: Partial<Card>) =>
    setCards((current) => current.map((card, index) => (index === cardIndex ? { ...card, ...patch } : card)));
  const removeCard = (cardIndex: number) =>
    setCards((current) => (current.length > 1 ? current.filter((_, index) => index !== cardIndex) : [emptyCard()]));
  const addCard = () => setCards((current) => [...current, emptyCard()]);

  return (
    <main className={styles.main}>
      <Header />
      <Controls
        mode={mode} setMode={setMode}
        levelInput={levelInput} setLevelInput={setLevelInput}
        compress={compress} setCompress={setCompress}
      />
      <CardList cards={cards} onChange={updateCard} onRemove={removeCard} onAdd={addCard} />
      <Results entries={entries} bestIndex={bestIndex} usePvp={usePvp} mode={mode} level={level} />
      <Notes />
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
