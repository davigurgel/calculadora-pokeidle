import type { Arena, Entry, RankingItem } from '../../utils/types';
import { ARENAS, buildRanking, formatDifference, formatNumber } from '../../utils/utils';
import PokemonName from '../PokemonName/PokemonName';
import styles from './Ranking.module.css';

type RankingProps = {
  entries: Entry[];
  bestIndex: number;
  arena: Arena;
};

type RankingRowProps = {
  item: RankingItem;
  arena: Arena;
  compared: boolean;
};

const levelText = (item: RankingItem, arena: Arena): string => {
  const level = `Nv ${formatNumber(item.entry.shownLevel)}`;
  if (item.countsAs === null) return level;
  return `${level} (luta como ${formatNumber(item.countsAs)} ${ARENAS[arena].short})`;
};

const matchText = (item: RankingItem): string => {
  if (item.matchUnreachable) return ' · não alcança o 1º, nem no teto do nível 150';
  if (item.levelToMatch === null) return '';
  return ` · empataria com o 1º no Nv ${formatNumber(item.levelToMatch)}`;
};

const RankingRow = ({ item, arena, compared }: RankingRowProps) => {
  const { entry, position, isBest, percentOfBest, behindPercent, leads } = item;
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
          {levelText(item, arena)}
          {behindPercent !== null && ` · ${formatDifference(behindPercent)}% abaixo do 1º`}
          {matchText(item)}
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

const Ranking = ({ entries, bestIndex, arena }: RankingProps) => (
  <section className={styles.ranking}>
    <h2 className={styles.heading}>Ranking</h2>
    <p className={styles.caption}>Poder total é a soma de HP, ATK, DEF, SP.ATK e SP.DEF.</p>
    <ol className={styles.list}>
      {buildRanking(entries, bestIndex, arena).map((item) => (
        <RankingRow key={item.entry.pokemon.number} item={item} arena={arena} compared={entries.length > 1} />
      ))}
    </ol>
  </section>
);

export default Ranking;
