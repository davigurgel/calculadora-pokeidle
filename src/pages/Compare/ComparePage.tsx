import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Arena, Card, LevelMode } from '../../utils/types';
import { compare, emptyCard } from '../../utils/utils';
import CardList from './components/CardList/CardList';
import Controls from './components/Controls/Controls';
import Notes from './components/Notes/Notes';
import Results from './components/Results/Results';
import styles from './ComparePage.module.css';

const ComparePage = () => {
  const { t } = useTranslation();
  const [cards, setCards] = useState<Card[]>([emptyCard(), emptyCard(), emptyCard()]);
  const [arena, setArena] = useState<Arena>('pvp');
  const [levelMode, setLevelMode] = useState<LevelMode>('ficha');
  const [levelInput, setLevelInput] = useState('1000');
  const level = Number(levelInput) || 0;
  const { entries, bestIndex } = useMemo(
    () => compare(cards, arena, levelMode, level),
    [cards, arena, levelMode, level],
  );

  const updateCard = (cardIndex: number, patch: Partial<Card>) =>
    setCards((current) => current.map((card, index) => (index === cardIndex ? { ...card, ...patch } : card)));
  const removeCard = (cardIndex: number) =>
    setCards((current) => (current.length > 1 ? current.filter((_, index) => index !== cardIndex) : [emptyCard()]));
  const addCard = () => setCards((current) => [...current, emptyCard()]);

  return (
    <>
      <p className={styles.intro}>{t('compare.intro')}</p>
      <Controls
        arena={arena} setArena={setArena}
        levelMode={levelMode} setLevelMode={setLevelMode}
        levelInput={levelInput} setLevelInput={setLevelInput}
      />
      <CardList cards={cards} onChange={updateCard} onRemove={removeCard} onAdd={addCard} />
      <Results entries={entries} bestIndex={bestIndex} arena={arena} levelMode={levelMode} level={level} />
      <Notes />
    </>
  );
};

export default ComparePage;
