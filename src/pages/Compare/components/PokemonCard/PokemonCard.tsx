import { useTranslation } from 'react-i18next';
import { pokemonTypes } from '../../../../utils/typeChart';
import type { Card } from '../../../../utils/types';
import { cardStatus, parseCard } from '../../../../utils/utils';
import OutlandBadge from '../../../../components/OutlandBadge/OutlandBadge';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import TypeBadge from '../../../../components/TypeBadge/TypeBadge';
import styles from './PokemonCard.module.css';

type PokemonCardProps = {
  index: number;
  card: Card;
  onChange: (patch: Partial<Card>) => void;
  onRemove: () => void;
};

const PokemonCard = ({ index, card, onChange, onRemove }: PokemonCardProps) => {
  const { t } = useTranslation();
  const status = cardStatus(card, t);
  const pokemon = status.ok ? parseCard(card) : null;
  const types = pokemon ? pokemonTypes(pokemon.types) : [];
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <b>{t('common.pokemonNumber', { number: index + 1 })}</b>
        <button type="button" className={styles.remove} aria-label={t('common.remove')} onClick={onRemove}>×</button>
      </div>
      <input
        className={styles.tag} type="text" maxLength={24} aria-label={t('common.tag')}
        placeholder={t('compare.tagPlaceholder')}
        value={card.tag} onChange={(event) => onChange({ tag: event.target.value })}
      />
      <textarea
        className={styles.text} rows={6} spellCheck={false}
        placeholder={t('common.pastePlaceholder')}
        value={card.text} onChange={(event) => onChange({ text: event.target.value })}
      />
      {pokemon ? (
        <div className={styles.summary}>
          <PokemonSprite pokemon={pokemon} />
          <div className={styles.summaryText}>
            <p className={`${styles.status} ${styles.ok}`}>
              {status.text}
              <OutlandBadge dexNumber={pokemon.dexNumber} />
            </p>
            {types.length > 0 && (
              <div className={styles.types} aria-label={t('types.label')}>
                {types.map((type) => <TypeBadge key={type} type={type} />)}
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className={styles.status}>{status.text}</p>
      )}
    </div>
  );
};

export default PokemonCard;
