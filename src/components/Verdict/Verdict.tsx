import type { Arena, Entry } from '../../utils/types';
import { ARENAS, buildVerdict, formatDifference } from '../../utils/utils';
import PokemonName from '../PokemonName/PokemonName';
import styles from './Verdict.module.css';

type VerdictProps = {
  entries: Entry[];
  bestIndex: number;
  arena: Arena;
};

const Verdict = ({ entries, bestIndex, arena }: VerdictProps) => {
  const verdict = buildVerdict(entries, bestIndex);
  if (!verdict) return null;
  const { best, second, gap, tie } = verdict;
  return (
    <section className={styles.verdict}>
      <p className={styles.label}>Melhor {ARENAS[arena].where}</p>
      <h2 className={styles.winner}>
        <span aria-hidden="true">🏆 </span>
        <PokemonName pokemon={best.pokemon} />
      </h2>
      <p className={styles.summary}>
        {tie ? (
          <>
            Praticamente empatado com <PokemonName pokemon={second.pokemon} />: só {formatDifference(gap)}% de
            diferença no poder total.
          </>
        ) : (
          <>
            Tem {formatDifference(gap)}% a mais de poder total que o 2º colocado, <PokemonName pokemon={second.pokemon} />.
          </>
        )}
      </p>
    </section>
  );
};

export default Verdict;
