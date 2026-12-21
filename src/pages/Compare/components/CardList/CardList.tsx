import { useTranslation } from 'react-i18next';
import type { Card } from '../../../../utils/types';
import { MAX_CARDS } from '../../../../utils/utils';
import PokemonCard from '../PokemonCard/PokemonCard';
import styles from './CardList.module.css';

type CardListProps = {
  cards: Card[];
  onChange: (cardIndex: number, patch: Partial<Card>) => void;
  onRemove: (cardIndex: number) => void;
  onAdd: () => void;
};

const CardList = ({ cards, onChange, onRemove, onAdd }: CardListProps) => {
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
      {cards.length < MAX_CARDS && (
        <button type="button" className={styles.add} onClick={onAdd}>
          {t('compare.addCard')}
        </button>
      )}
    </>
  );
};

export default CardList;
