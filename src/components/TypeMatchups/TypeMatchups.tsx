import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import type { PokemonType, TypeMultiplier } from '../../utils/typeChart';
import { formatMultiplier, typeMatchups } from '../../utils/typeChart';
import TypeBadge from '../TypeBadge/TypeBadge';
import styles from './TypeMatchups.module.css';

type TypeMatchupsProps = {
  types: PokemonType[];
};

type MatchupRowProps = {
  label: string;
  items: TypeMultiplier[];
  showMultiplier: boolean;
};

// Uma linha da lista: o rótulo e as etiquetas dos tipos, ou um traço quando não há nenhum.
const MatchupRow = ({ label, items, showMultiplier }: MatchupRowProps) => {
  const locale = useLocale();
  return (
    <div className={styles.row}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.badges}>
        {items.length === 0
          ? <span className={styles.none}>—</span>
          : items.map((item) => (
            <TypeBadge
              key={item.type} type={item.type}
              multiplier={showMultiplier ? formatMultiplier(item.multiplier, locale) : undefined}
            />
          ))}
      </dd>
    </div>
  );
};

// Acordeão fechado de início com as forças e fraquezas dos tipos do pokemon (Wiki: Tipos).
const TypeMatchups = ({ types }: TypeMatchupsProps) => {
  const { t } = useTranslation();
  if (types.length === 0) return null;
  const matchups = typeMatchups(types);
  const immune = matchups.immuneTo.map((type) => ({ type, multiplier: 0 }));

  return (
    <details className={styles.accordion}>
      <summary className={styles.summary}>{t('types.title')}</summary>
      <div className={styles.content}>
        <h4 className={styles.heading}>{t('types.defense')}</h4>
        <dl className={styles.list}>
          <MatchupRow label={t('types.weakTo')} items={matchups.weakTo} showMultiplier />
          <MatchupRow label={t('types.resists')} items={matchups.resists} showMultiplier />
          <MatchupRow label={t('types.immuneTo')} items={immune} showMultiplier={false} />
        </dl>
        <h4 className={styles.heading}>{t('types.attack')}</h4>
        <dl className={styles.list}>
          <MatchupRow label={t('types.strongAgainst')} items={matchups.strongAgainst} showMultiplier={false} />
          <MatchupRow label={t('types.weakAgainst')} items={matchups.weakAgainst} showMultiplier />
        </dl>
        <p className={styles.note}>{t('types.huntNote')}</p>
      </div>
    </details>
  );
};

export default TypeMatchups;
