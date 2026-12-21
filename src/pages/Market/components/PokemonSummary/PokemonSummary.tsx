import { useTranslation } from 'react-i18next';
import OutlandBadge from '../../../../components/OutlandBadge/OutlandBadge';
import PokemonDetails from '../../../../components/PokemonDetails/PokemonDetails';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import TypeBadge from '../../../../components/TypeBadge/TypeBadge';
import { useLocale } from '../../../../i18n/useLocale';
import { isPokemonType } from '../../../../utils/typeChart';
import type { Pokemon } from '../../../../utils/types';
import styles from './PokemonSummary.module.css';

type PokemonSummaryProps = {
  pokemon: Pokemon;
};

// O pokemon colado: imagem, nome, nível e tipos, e embaixo tudo o que a ficha traz.
const PokemonSummary = ({ pokemon }: PokemonSummaryProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const types = pokemon.types.filter(isPokemonType);
  return (
    <div className={styles.summary}>
      <div className={styles.header}>
        <PokemonSprite pokemon={pokemon} />
        <div>
          <p className={styles.name}>
            {pokemon.name}
            {pokemon.shiny && <span className={styles.shiny}>{` ✨ ${t('market.summary.shiny')}`}</span>}
            {' · '}
            {t('common.levelShort', { level: pokemon.level.toLocaleString(locale) })}
            <OutlandBadge dexNumber={pokemon.dexNumber} />
          </p>
          {types.length > 0 && (
            <p className={styles.types}>{types.map((type) => <TypeBadge key={type} type={type} />)}</p>
          )}
        </div>
      </div>
      <PokemonDetails pokemon={pokemon} />
    </div>
  );
};

export default PokemonSummary;
