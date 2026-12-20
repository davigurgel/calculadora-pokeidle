import type { TeamCandidate } from '../../utils/types';
import styles from './TeamPokemonName.module.css';

type TeamPokemonNameProps = {
  candidate: TeamCandidate;
};

const TeamPokemonName = ({ candidate }: TeamPokemonNameProps) => (
  <span className={styles.name}>
    {candidate.pokemon.name}
    {candidate.pokemon.shiny ? ' ✨' : ''}
    {candidate.entry.tag && <span className={styles.tag}>{candidate.entry.tag}</span>}
    {candidate.entry.zMove && <span className={styles.badge}>Z-Move</span>}
    {candidate.entry.aoe && <span className={styles.badge}>AoE</span>}
  </span>
);

export default TeamPokemonName;
