import { useState } from 'react';
import { spriteUrl } from '../../utils/team';
import type { Pokemon } from '../../utils/types';
import styles from './PokemonSprite.module.css';

type PokemonSpriteProps = {
  pokemon: Pokemon;
};

// Imagem só decorativa: o nome já está ao lado. Sem sprite (ou se ele não carregar), fica um espaço vazio.
const PokemonSprite = ({ pokemon }: PokemonSpriteProps) => {
  const url = spriteUrl(pokemon.dexNumber, pokemon.shiny);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = url !== null && failedUrl !== url;

  return (
    <span className={styles.frame} aria-hidden="true">
      {showImage
        ? <img className={styles.image} src={url} alt="" width={56} height={56} loading="lazy" onError={() => setFailedUrl(url)} />
        : <span className={styles.missing}>?</span>}
    </span>
  );
};

export default PokemonSprite;
