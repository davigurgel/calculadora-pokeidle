import type { ComparedPokemon } from '../../utils/types';
import styles from './PokemonName.module.css';

type PokemonNameProps = {
  pokemon: ComparedPokemon;
};

const PokemonName = ({ pokemon }: PokemonNameProps) => (
  <>
    {pokemon.name}
    {pokemon.shiny ? ' ✨' : ''}
    <span className={styles.tag}>{pokemon.tag || `Pokemon ${pokemon.number}`}</span>
  </>
);

export default PokemonName;
