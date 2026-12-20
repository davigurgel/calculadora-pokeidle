import { useTranslation } from 'react-i18next';
import type { ComparedPokemon } from '../../utils/types';
import styles from './PokemonName.module.css';

type PokemonNameProps = {
  pokemon: ComparedPokemon;
};

const PokemonName = ({ pokemon }: PokemonNameProps) => {
  const { t } = useTranslation();
  return (
    <>
      {pokemon.name}
      {pokemon.shiny ? ' ✨' : ''}
      <span className={styles.tag}>{pokemon.tag || t('common.pokemonNumber', { number: pokemon.number })}</span>
    </>
  );
};

export default PokemonName;
