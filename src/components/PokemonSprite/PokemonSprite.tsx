import { useState } from 'react';
import { spriteDexNumber } from '../../utils/outland';
import { spriteUrl } from '../../utils/team';
import type { Pokemon } from '../../utils/types';
import styles from './PokemonSprite.module.css';

type PokemonSpriteProps = {
  pokemon: Pokemon;
  fill?: boolean; // ocupa o espaço de quem o contém (ex.: a casa do tabuleiro), em vez dos 56px
};

// Imagem só decorativa: o nome já está ao lado. Sem sprite (ou se ele não carregar), fica um espaço vazio.
const PokemonSprite = ({ pokemon, fill = false }: PokemonSpriteProps) => {
  // Variante de Outland usa a imagem da espécie normal (Ancient Pupitar → Pupitar).
  const url = spriteUrl(spriteDexNumber(pokemon.name, pokemon.dexNumber), pokemon.shiny);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = url !== null && failedUrl !== url;

  return (
    <span className={fill ? `${styles.frame} ${styles.fill}` : styles.frame} aria-hidden="true">
      {showImage
        ? <img className={styles.image} src={url} alt="" width={56} height={56} loading="lazy" onError={() => setFailedUrl(url)} />
        : <span className={styles.missing}>?</span>}
    </span>
  );
};

export default PokemonSprite;
