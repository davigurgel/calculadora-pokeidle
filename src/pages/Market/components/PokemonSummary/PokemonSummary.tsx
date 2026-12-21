import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import OutlandBadge from '../../../../components/OutlandBadge/OutlandBadge';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import TypeBadge from '../../../../components/TypeBadge/TypeBadge';
import { useLocale } from '../../../../i18n/useLocale';
import { isPokemonType } from '../../../../utils/typeChart';
import type { Pokemon, Stat } from '../../../../utils/types';
import { formatGrade, gradeBand, ivTotalColor, potencyColor, qualityColor } from '../../../../utils/utils';
import SummaryTile from '../SummaryTile/SummaryTile';
import styles from './PokemonSummary.module.css';

type PokemonSummaryProps = {
  pokemon: Pokemon;
};

const STATS: Stat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'];

// O pokemon colado, com tudo o que a ficha traz: tipos, nota, poder, potência, qualidade, IV, TMs e os stats.
const PokemonSummary = ({ pokemon }: PokemonSummaryProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const number = (value: number, digits = 0) => value.toLocaleString(locale, { maximumFractionDigits: digits });
  const gradeStyle = pokemon.grade !== null
    ? { '--grade-color': `var(--grade-${gradeBand(pokemon.grade)})` } as CSSProperties
    : undefined;
  const types = pokemon.types.filter(isPokemonType);
  return (
    <div className={styles.summary}>
      <div className={styles.header}>
        <PokemonSprite pokemon={pokemon} />
        <div>
          <p className={styles.name}>
            {pokemon.name}
            {pokemon.shiny && <span className={styles.shiny}>{` ✨ ${t('market.summary.shiny')}`}</span>}
            {' · '}
            {t('common.levelShort', { level: number(pokemon.level) })}
            <OutlandBadge dexNumber={pokemon.dexNumber} />
          </p>
          {types.length > 0 && (
            <p className={styles.types}>{types.map((type) => <TypeBadge key={type} type={type} />)}</p>
          )}
        </div>
      </div>

      <ul className={styles.tiles}>
        {pokemon.grade !== null && (
          <SummaryTile label={t('market.summary.grade')}>
            <span className={styles.grade} style={gradeStyle}>{formatGrade(pokemon.grade, locale)}</span>
          </SummaryTile>
        )}
        {pokemon.power !== null && <SummaryTile label={t('market.summary.power')}>{number(pokemon.power)}</SummaryTile>}
        {pokemon.potency !== null && (
          <SummaryTile label={t('market.summary.potency')}>
            <span className={styles.tier} style={{ '--tier-color': potencyColor(pokemon.potency) } as CSSProperties}>
              P{pokemon.potency}
            </span>
          </SummaryTile>
        )}
        {pokemon.quality !== null && (
          <SummaryTile
            label={t('market.summary.quality')}
            info={pokemon.qualityRank !== null ? t('market.summary.qualityRank', { rank: pokemon.qualityRank }) : undefined}
          >
            <span className={styles.tier} style={{ '--tier-color': qualityColor(pokemon.quality) } as CSSProperties}>
              {number(pokemon.quality, 3)}
            </span>
          </SummaryTile>
        )}
        {pokemon.ivTotal !== null && (
          <SummaryTile label={t('market.summary.iv')}>
            <span className={styles.tier} style={{ '--tier-color': ivTotalColor(pokemon.ivTotal) } as CSSProperties}>
              {pokemon.ivMax !== null ? `${pokemon.ivTotal} / ${pokemon.ivMax}` : pokemon.ivTotal}
            </span>
          </SummaryTile>
        )}
        <SummaryTile label="Z-Move">{t(pokemon.zMove ? 'market.summary.yes' : 'market.summary.no')}</SummaryTile>
        <SummaryTile label="AoE">{t(pokemon.aoe ? 'market.summary.yes' : 'market.summary.no')}</SummaryTile>
      </ul>

      <table className={styles.stats}>
        <caption className={styles.caption}>{t('market.summary.caption')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('market.summary.stat')}</th>
            <th scope="col">{t('market.summary.base')}</th>
            <th scope="col">IV</th>
            <th scope="col">{t('market.summary.value', { level: number(pokemon.level) })}</th>
          </tr>
        </thead>
        <tbody>
          {STATS.map((stat) => (
            <tr key={stat}>
              <th scope="row">{stat}</th>
              <td>{number(pokemon.baseStats[stat])}</td>
              <td>{pokemon.ivs ? pokemon.ivs[stat] : '–'}</td>
              <td>{number(pokemon.stats[stat])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PokemonSummary;
