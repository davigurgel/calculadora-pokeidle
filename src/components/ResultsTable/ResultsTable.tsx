import type { Entry, Row, StatCell } from '../../utils/types';
import { COMBAT_STATS, buildRows, formatDifference, formatNumber } from '../../utils/utils';
import PokemonName from '../PokemonName/PokemonName';
import styles from './ResultsTable.module.css';

type ResultsTableProps = {
  entries: Entry[];
  bestIndex: number;
};

type ValueCellProps = {
  cell: StatCell;
  showComparison: boolean;
  className?: string;
};

type ResultRowProps = {
  row: Row;
  showComparison: boolean;
};

const ValueCell = ({ cell, showComparison, className }: ValueCellProps) => {
  const classes = [className, showComparison && cell.isTop ? styles.top : undefined].filter(Boolean).join(' ');
  return (
    <td className={classes || undefined}>
      {showComparison && cell.isTop && <span aria-label="maior valor">★ </span>}
      {formatNumber(cell.value)}
      {showComparison && cell.behindPercent !== null && (
        <span className={styles.behind}>−{formatDifference(cell.behindPercent)}%</span>
      )}
    </td>
  );
};

const ResultRow = ({ row, showComparison }: ResultRowProps) => (
  <tr className={row.isBest ? styles.best : undefined}>
    <td>{row.position}º</td>
    <td><PokemonName pokemon={row.entry.pokemon} /></td>
    {COMBAT_STATS.map((stat) => (
      <ValueCell key={stat} cell={row.cells[stat]} showComparison={showComparison} />
    ))}
    <ValueCell cell={row.total} showComparison={showComparison} className={styles.sum} />
  </tr>
);

const ResultsTable = ({ entries, bestIndex }: ResultsTableProps) => {
  const showComparison = entries.length > 1;
  return (
    <section>
      <h2 className={styles.heading}>Stats lado a lado</h2>
      {showComparison && (
        <p className={styles.caption}>★ marca o maior valor de cada coluna. O % mostra quanto falta para ele.</p>
      )}
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Pos.</th><th>Pokemon</th>
              {COMBAT_STATS.map((stat) => <th key={stat}>{stat}</th>)}
              <th>Poder total</th>
            </tr>
          </thead>
          <tbody>
            {buildRows(entries, bestIndex).map((row) => (
              <ResultRow key={row.entry.pokemon.number} row={row} showComparison={showComparison} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ResultsTable;
