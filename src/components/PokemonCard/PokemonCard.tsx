import type { Card } from '../../utils/types';
import { cardStatus } from '../../utils/utils';
import styles from './PokemonCard.module.css';

type PokemonCardProps = {
  index: number;
  card: Card;
  onChange: (patch: Partial<Card>) => void;
  onRemove: () => void;
};

const PokemonCard = ({ index, card, onChange, onRemove }: PokemonCardProps) => {
  const status = cardStatus(card);
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <b>Pokemon {index + 1}</b>
        <button type="button" className={styles.remove} aria-label="Remover" onClick={onRemove}>×</button>
      </div>
      <input
        className={styles.tag} type="text" maxLength={24} aria-label="Identificação"
        placeholder="Identificação (ex.: alt, nv 397, P3)"
        value={card.tag} onChange={(event) => onChange({ tag: event.target.value })}
      />
      <textarea
        className={styles.text} rows={6} spellCheck={false}
        placeholder="Cole aqui a ficha do pokemon (botão Copiar p/ ChatGPT)"
        value={card.text} onChange={(event) => onChange({ text: event.target.value })}
      />
      <p className={status.ok ? `${styles.status} ${styles.ok}` : styles.status}>{status.text}</p>
    </div>
  );
};

export default PokemonCard;
