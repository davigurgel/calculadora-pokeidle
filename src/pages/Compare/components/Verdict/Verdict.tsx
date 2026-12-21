import { Trans, useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import type { Arena, Entry } from '../../../../utils/types';
import { buildVerdict, formatDifference } from '../../../../utils/utils';
import PokemonName from '../PokemonName/PokemonName';
import styles from './Verdict.module.css';

type VerdictProps = {
  entries: Entry[];
  bestIndex: number;
  arena: Arena;
};

const Verdict = ({ entries, bestIndex, arena }: VerdictProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const verdict = buildVerdict(entries, bestIndex);
  if (!verdict) return null;
  const { best, second, gap, tie } = verdict;
  return (
    <section className={styles.verdict}>
      <p className={styles.label}>{t('compare.verdict.best', { where: t(`arenas.${arena}.where`) })}</p>
      <h2 className={styles.winner}>
        <span aria-hidden="true">🏆 </span>
        <PokemonName pokemon={best.pokemon} />
      </h2>
      <p className={styles.summary}>
        <Trans
          i18nKey={tie ? 'compare.verdict.tie' : 'compare.verdict.lead'}
          values={{ gap: formatDifference(gap, locale) }}
          components={{ second: <PokemonName pokemon={second.pokemon} /> }}
        />
      </p>
    </section>
  );
};

export default Verdict;
