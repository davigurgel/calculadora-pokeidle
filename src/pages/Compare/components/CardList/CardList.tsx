import { useTranslation } from 'react-i18next';
import TrashIcon from '../../../../components/TrashIcon/TrashIcon';
import type { Card } from '../../../../utils/types';
import { MAX_CARDS } from '../../../../utils/utils';
import PokemonCard from '../PokemonCard/PokemonCard';
import styles from './CardList.module.css';

type CardListProps = {
  cards: Card[];
  onChange: (cardIndex: number, patch: Partial<Card>) => void;
  onRemove: (cardIndex: number) => void;
  onAdd: () => void;
  canClear: boolean;
  onClear: () => void;
};

const CardList = ({ cards, onChange, onRemove, onAdd, canClear, onClear }: CardListProps) => {
  const { t } = useTranslation();
  return (
    <>
      <div className={styles.grid}>
        {cards.map((card, index) => (
          <PokemonCard
            key={index}
            index={index}
            card={card}
            onChange={(patch) => onChange(index, patch)}
            onRemove={() => onRemove(index)}
          />
        ))}
      </div>
      <div className={styles.actions}>
        {cards.length < MAX_CARDS && (
          <button type="button" className={styles.add} onClick={onAdd}>
            {t('compare.addCard')}
          </button>
        )}
        <button
          type="button" className={styles.clear} onClick={onClear} disabled={!canClear}
          title={t('compare.clear.hint')}
        >
          <TrashIcon size={16} />
          {t('compare.clear.button')}
        </button>
      </div>
    </>
  );
};

export default CardList;
