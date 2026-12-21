import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import type { Arena, Entry, RankingItem } from '../../../../utils/types';
import { buildRanking, formatDifference, formatNumber } from '../../../../utils/utils';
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

const levelText = (item: RankingItem, arena: Arena, translate: TFunction): string => {
  const level = translate('common.levelShort', { level: item.entry.shownLevel });
  if (item.countsAs === null) return level;
  return translate('compare.ranking.fightsAs', { level, fighting: item.countsAs, where: translate(`arenas.${arena}.short`) });
};

const matchText = (item: RankingItem, translate: TFunction): string => {
  if (item.matchUnreachable) return ` · ${translate('compare.ranking.unreachable')}`;
  if (item.levelToMatch === null) return '';
  return ` · ${translate('compare.ranking.match', { level: item.levelToMatch })}`;
};

const RankingRow = ({ item, arena, compared }: RankingRowProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const { entry, position, isBest, percentOfBest, behindPercent, leads } = item;
  return (
    <li className={isBest ? `${styles.item} ${styles.best}` : styles.item}>
      <span className={styles.position}>{t('compare.ranking.position', { position })}</span>
      <div className={styles.body}>
        <div className={styles.header}>
          <span className={styles.name}><PokemonName pokemon={entry.pokemon} /></span>
          <span className={styles.total}>{formatNumber(entry.sum, locale)}</span>
        </div>
        <div className={styles.bar} aria-hidden="true">
          <div className={styles.fill} style={{ width: `${percentOfBest}%` }} />
        </div>
        <p className={styles.details}>
          {levelText(item, arena, t)}
          {behindPercent !== null
            && ` · ${t('compare.ranking.behind', { percent: formatDifference(behindPercent, locale) })}`}
          {matchText(item, t)}
        </p>
        {compared && (
          leads.length > 0 ? (
            <p className={styles.leads}>
              {t('compare.ranking.leads')}
              {leads.map((stat) => <span key={stat} className={styles.chip}>{stat}</span>)}
            </p>
          ) : (
            <p className={styles.noLeads}>{t('compare.ranking.noLeads')}</p>
          )
        )}
      </div>
    </li>
  );
};

const Ranking = ({ entries, bestIndex, arena }: RankingProps) => {
  const { t } = useTranslation();
  return (
    <section className={styles.ranking}>
      <h2 className={styles.heading}>{t('compare.ranking.heading')}</h2>
      <p className={styles.caption}>{t('compare.ranking.caption')}</p>
      <ol className={styles.list}>
        {buildRanking(entries, bestIndex, arena).map((item) => (
          <RankingRow key={item.entry.pokemon.number} item={item} arena={arena} compared={entries.length > 1} />
        ))}
      </ol>
    </section>
  );
};

export default Ranking;
