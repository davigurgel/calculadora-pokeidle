import type { Entry, Mode, StatDiff } from '../../utils/types';
import { WHERE, buildVerdict, formatNumber, formatPercent, formatSigned } from '../../utils/utils';
import PokemonName from '../PokemonName/PokemonName';
import styles from './Verdict.module.css';

type VerdictProps = {
  entries: Entry[];
  bestIndex: number;
  mode: Mode;
};

const listDiffs = (items: StatDiff[]): string =>
  items.map((item) => `${item.stat} (${formatSigned(item.diff)})`).join(', ');

const Verdict = ({ entries, bestIndex, mode }: VerdictProps) => {
  const verdict = buildVerdict(entries, bestIndex);
  if (!verdict) return null;
  const { best, second, gap, tie, win, lose } = verdict;
  return (
    <div className={styles.verdict}>
      <b>Melhor {WHERE[mode]}: <PokemonName pokemon={best.pokemon} /></b>
      <p>
        {tie ? (
          <>
            Quase empate com <PokemonName pokemon={second.pokemon} />: a diferença na soma é de só {formatPercent(gap, 1)}%.
          </>
        ) : (
          <>
            Soma {formatNumber(best.sum)}, {formatPercent(gap)}% acima de <PokemonName pokemon={second.pokemon} /> ({formatNumber(second.sum)}).
          </>
        )}
      </p>
      {win.length > 0 && <p className={styles.gain}>Ganha em {listDiffs(win)}.</p>}
      {lose.length > 0 && <p className={styles.loss}>Perde em {listDiffs(lose)}.</p>}
      <p className={styles.muted}>
        O melhor é o de maior soma dos cinco stats que contam em combate. Em cada coluna, o maior valor aparece em
        destaque. A coluna Nv real mostra em que nível cada um dos outros o alcançaria.
      </p>
    </div>
  );
};

export default Verdict;
