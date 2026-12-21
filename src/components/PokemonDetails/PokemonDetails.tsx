import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import type { Pokemon, Stat } from '../../utils/types';
import { formatGrade, gradeBand, ivTotalColor, potencyColor, qualityColor } from '../../utils/utils';
import SummaryTile from '../SummaryTile/SummaryTile';
import styles from './PokemonDetails.module.css';

type PokemonDetailsProps = {
  pokemon: Pokemon;
  showPower?: boolean; // o Montar time já mostra o ⚔ da arena no card
};

const STATS: Stat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'];

// O que a ficha traz do pokemon: nota, poder, potência, qualidade, IV, TMs e os stats, nas cores das faixas.
const PokemonDetails = ({ pokemon, showPower = true }: PokemonDetailsProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const number = (value: number, digits = 0) => value.toLocaleString(locale, { maximumFractionDigits: digits });
  const gradeStyle = pokemon.grade !== null
    ? { '--grade-color': `var(--grade-${gradeBand(pokemon.grade)})` } as CSSProperties
    : undefined;
  return (
    <>
      <ul className={styles.tiles}>
        {pokemon.grade !== null && (
          <SummaryTile label={t('common.details.grade')}>
            <span className={styles.grade} style={gradeStyle}>{formatGrade(pokemon.grade, locale)}</span>
          </SummaryTile>
        )}
        {showPower && pokemon.power !== null && (
          <SummaryTile label={t('common.details.power')}>{number(pokemon.power)}</SummaryTile>
        )}
        {pokemon.potency !== null && (
          <SummaryTile label={t('common.details.potency')}>
            <span className={styles.tier} style={{ '--tier-color': potencyColor(pokemon.potency) } as CSSProperties}>
              P{pokemon.potency}
            </span>
          </SummaryTile>
        )}
        {pokemon.quality !== null && (
          <SummaryTile
            label={t('common.details.quality')}
            info={pokemon.qualityRank !== null ? t('common.details.qualityRank', { rank: pokemon.qualityRank }) : undefined}
          >
            <span className={styles.tier} style={{ '--tier-color': qualityColor(pokemon.quality) } as CSSProperties}>
              {number(pokemon.quality, 3)}
            </span>
          </SummaryTile>
        )}
        {pokemon.ivTotal !== null && (
          <SummaryTile label={t('common.details.iv')}>
            <span className={styles.tier} style={{ '--tier-color': ivTotalColor(pokemon.ivTotal) } as CSSProperties}>
              {pokemon.ivMax !== null ? `${pokemon.ivTotal} / ${pokemon.ivMax}` : pokemon.ivTotal}
            </span>
          </SummaryTile>
        )}
        <SummaryTile label="Z-Move">{t(pokemon.zMove ? 'common.details.yes' : 'common.details.no')}</SummaryTile>
        <SummaryTile label="AoE">{t(pokemon.aoe ? 'common.details.yes' : 'common.details.no')}</SummaryTile>
      </ul>

      <table className={styles.stats}>
        <caption className={styles.caption}>{t('common.details.caption')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('common.details.stat')}</th>
            <th scope="col">{t('common.details.base')}</th>
            <th scope="col">IV</th>
            <th scope="col">{t('common.details.value', { level: number(pokemon.level) })}</th>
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
    </>
  );
};

export default PokemonDetails;
