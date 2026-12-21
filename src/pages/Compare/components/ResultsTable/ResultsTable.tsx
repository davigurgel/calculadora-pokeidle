import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import type { Entry, Row, StatCell } from '../../../../utils/types';
import { COMBAT_STATS, buildRows, formatDifference, formatNumber } from '../../../../utils/utils';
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
  const { t } = useTranslation();
  const locale = useLocale();
  const classes = [className, showComparison && cell.isTop ? styles.top : undefined].filter(Boolean).join(' ');
  return (
    <td className={classes || undefined}>
      {showComparison && cell.isTop && <span aria-label={t('compare.table.top')}>★ </span>}
      {formatNumber(cell.value, locale)}
      {showComparison && cell.behindPercent !== null && (
        <span className={styles.behind}>−{formatDifference(cell.behindPercent, locale)}%</span>
      )}
    </td>
  );
};

const ResultRow = ({ row, showComparison }: ResultRowProps) => {
  const { t } = useTranslation();
  return (
    <tr className={row.isBest ? styles.best : undefined}>
      <td>{t('compare.ranking.position', { position: row.position })}</td>
      <td><PokemonName pokemon={row.entry.pokemon} /></td>
      {COMBAT_STATS.map((stat) => (
        <ValueCell key={stat} cell={row.cells[stat]} showComparison={showComparison} />
      ))}
      <ValueCell cell={row.total} showComparison={showComparison} className={styles.sum} />
    </tr>
  );
};

const ResultsTable = ({ entries, bestIndex }: ResultsTableProps) => {
  const { t } = useTranslation();
  const showComparison = entries.length > 1;
  return (
    <section>
      <h2 className={styles.heading}>{t('compare.table.heading')}</h2>
      {showComparison && <p className={styles.caption}>{t('compare.table.caption')}</p>}
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{t('compare.table.position')}</th><th>{t('compare.table.pokemon')}</th>
              {COMBAT_STATS.map((stat) => <th key={stat}>{stat}</th>)}
              <th>{t('compare.table.total')}</th>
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
