import type { Entry, RankingItem } from '../../utils/types';
import { buildRanking, formatDifference, formatNumber } from '../../utils/utils';
import PokemonName from '../PokemonName/PokemonName';
import styles from './Ranking.module.css';

type RankingProps = {
  entries: Entry[];
  bestIndex: number;
  usePvp: boolean;
};

type RankingRowProps = {
  item: RankingItem;
  compared: boolean;
};

const levelText = (item: RankingItem): string => {
  const level = `Nv ${formatNumber(item.entry.shownLevel)}`;
  return item.countsAs === null ? level : `${level} (conta como ${formatNumber(item.countsAs)} no PvP)`;
};

const RankingRow = ({ item, compared }: RankingRowProps) => {
  const { entry, position, isBest, percentOfBest, behindPercent, levelToMatch, leads } = item;
  return (
    <li className={isBest ? `${styles.item} ${styles.best}` : styles.item}>
      <span className={styles.position}>{position}º</span>
      <div className={styles.body}>
        <div className={styles.header}>
          <span className={styles.name}><PokemonName pokemon={entry.pokemon} /></span>
          <span className={styles.total}>{formatNumber(entry.sum)}</span>
        </div>
        <div className={styles.bar} aria-hidden="true">
          <div className={styles.fill} style={{ width: `${percentOfBest}%` }} />
        </div>
        <p className={styles.details}>
          {levelText(item)}
          {behindPercent !== null && ` · ${formatDifference(behindPercent)}% abaixo do 1º`}
          {levelToMatch !== null && ` · empataria com o 1º no Nv ${formatNumber(levelToMatch)}`}
        </p>
        {compared && (
          leads.length > 0 ? (
            <p className={styles.leads}>
              Melhor em:
              {leads.map((stat) => <span key={stat} className={styles.chip}>{stat}</span>)}
            </p>
          ) : (
            <p className={styles.noLeads}>Não é o melhor em nenhum stat.</p>
          )
        )}
      </div>
    </li>
  );
};

const Ranking = ({ entries, bestIndex, usePvp }: RankingProps) => (
  <section className={styles.ranking}>
    <h2 className={styles.heading}>Ranking</h2>
    <p className={styles.caption}>Poder total é a soma de HP, ATK, DEF, SP.ATK e SP.DEF.</p>
    <ol className={styles.list}>
      {buildRanking(entries, bestIndex, usePvp).map((item) => (
        <RankingRow key={item.entry.pokemon.number} item={item} compared={entries.length > 1} />
      ))}
    </ol>
  </section>
);

export default Ranking;
