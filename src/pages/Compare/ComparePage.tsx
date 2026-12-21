import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Toast from '../../components/Toast/Toast';
import type { Arena, Card, CompareState, LevelMode, ToastData } from '../../utils/types';
import { compare, emptyCard, initialCompareState, isInitialCompareState } from '../../utils/utils';
import CardList from './components/CardList/CardList';
import Controls from './components/Controls/Controls';
import Notes from './components/Notes/Notes';
import Results from './components/Results/Results';
import styles from './ComparePage.module.css';

const ComparePage = () => {
  const { t } = useTranslation();
  const [state, setState] = useState<CompareState>(initialCompareState);
  // O que estava na tela antes do Limpar, para o "Desfazer" do aviso.
  const [cleared, setCleared] = useState<CompareState | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const { cards, arena, levelMode, levelInput } = state;
  const level = Number(levelInput) || 0;
  const { entries, bestIndex } = useMemo(
    () => compare(cards, arena, levelMode, level),
    [cards, arena, levelMode, level],
  );

  const updateState = (patch: Partial<CompareState>) => setState((current) => ({ ...current, ...patch }));
  const updateCards = (change: (current: Card[]) => Card[]) =>
    setState((current) => ({ ...current, cards: change(current.cards) }));
  const updateCard = (cardIndex: number, patch: Partial<Card>) =>
    updateCards((current) => current.map((card, index) => (index === cardIndex ? { ...card, ...patch } : card)));
  const removeCard = (cardIndex: number) =>
    updateCards((current) => (current.length > 1 ? current.filter((_, index) => index !== cardIndex) : [emptyCard()]));
  const addCard = () => updateCards((current) => [...current, emptyCard()]);

  const closeToast = () => {
    setToast(null);
    setCleared(null);
  };
  const clearAll = () => {
    setCleared(state);
    setToast({ id: Date.now(), title: t('compare.clear.title'), message: t('compare.clear.done') });
    setState(initialCompareState());
  };
  const undoClear = () => {
    if (cleared) setState(cleared);
    closeToast();
  };

  return (
    <>
      <p className={styles.intro}>{t('compare.intro')}</p>
      <Controls
        arena={arena} setArena={(next: Arena) => updateState({ arena: next })}
        levelMode={levelMode} setLevelMode={(next: LevelMode) => updateState({ levelMode: next })}
        levelInput={levelInput} setLevelInput={(next: string) => updateState({ levelInput: next })}
      />
      <CardList
        cards={cards} onChange={updateCard} onRemove={removeCard} onAdd={addCard}
        canClear={!isInitialCompareState(state)} onClear={clearAll}
      />
      <Results entries={entries} bestIndex={bestIndex} arena={arena} levelMode={levelMode} level={level} />
      <Notes />
      <Toast toast={toast} actionLabel={t('common.undo')} onAction={undoClear} onClose={closeToast} />
    </>
  );
};

export default ComparePage;
