import type { CSSProperties } from 'react';
import type { PokemonType } from '../../utils/typeChart';
import { typeColorVariable } from '../../utils/typeChart';
import styles from './TypeBadge.module.css';

type TypeBadgeProps = {
  type: PokemonType;
  multiplier?: string;
};

// Etiqueta do tipo na cor dele, com o nome como a ficha escreve ("GHOST"). O multiplicador é opcional.
const TypeBadge = ({ type, multiplier }: TypeBadgeProps) => {
  const colorStyle = { '--chip-color': `var(${typeColorVariable(type)})` } as CSSProperties;
  return (
    <span className={styles.badge} style={colorStyle}>
      {type}
      {multiplier && <span className={styles.multiplier}>{multiplier}</span>}
    </span>
  );
};

export default TypeBadge;
