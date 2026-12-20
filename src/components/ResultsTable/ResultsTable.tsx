import type { Entry, Row } from '../../utils/types';
import { COMBAT_STATS, buildRows, formatNumber, formatPercent } from '../../utils/utils';
import PokemonName from '../PokemonName/PokemonName';
import styles from './ResultsTable.module.css';

type ResultRowProps = {
  row: Row;
};

type ResultsTableProps = {
  entries: Entry[];
  bestIndex: number;
  usePvp: boolean;
};

const ResultRow = ({ row }: ResultRowProps) => {
  const { entry, isBest, position, countsAs, isTop, diffPercent, levelToMatch } = row;
  return (
    <tr className={isBest ? styles.best : undefined}>
      <td>{position}º</td>
      <td><PokemonName pokemon={entry.pokemon} /></td>
      <td>Nv {formatNumber(entry.shownLevel)}{countsAs !== null && ` (conta ${formatNumber(countsAs)})`}</td>
      {COMBAT_STATS.map((stat) => (
        <td key={stat} className={isTop[stat] ? styles.top : undefined}>{formatNumber(entry.scaled[stat])}</td>
      ))}
      <td className={styles.sum}>{formatNumber(entry.sum)}</td>
      <td>
        {diffPercent === null ? '—' : (
          <span className={diffPercent >= 0 ? styles.gain : styles.loss}>
            {diffPercent >= 0 ? '+' : ''}{formatPercent(diffPercent)}%
          </span>
        )}
      </td>
      <td>{levelToMatch === null ? '—' : `Nv ${formatNumber(levelToMatch)}`}</td>
    </tr>
  );
};

const ResultsTable = ({ entries, bestIndex, usePvp }: ResultsTableProps) => (
  <div className={styles.scroll}>
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Pos.</th><th>Pokemon</th><th>Nível</th>
          {COMBAT_STATS.map((stat) => <th key={stat}>{stat}</th>)}
          <th>Soma</th><th>vs melhor</th><th>Nv real para igualar o melhor</th>
        </tr>
      </thead>
      <tbody>
        {buildRows(entries, bestIndex, usePvp).map((row) => <ResultRow key={row.entry.pokemon.number} row={row} />)}
      </tbody>
    </table>
  </div>
);

export default ResultsTable;
