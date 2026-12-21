import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import TypeBadge from '../../../../components/TypeBadge/TypeBadge';
import { useLocale } from '../../../../i18n/useLocale';
import { formatSaleDate, formatShortPrice } from '../../../../utils/market';
import { isPokemonType } from '../../../../utils/typeChart';
import type { CombatStat, Currency, MarketSale, Stat } from '../../../../utils/types';
import { formatGrade, gradeBand, ivTotalColor, potencyColor, qualityColor } from '../../../../utils/utils';
import styles from './TopSale.module.css';

type TopSaleProps = {
  currency: Currency;
  sale: MarketSale | null;
  shiny: boolean; // a ficha é shiny: a venda procurada era só entre os shiny
};

const STATS: Stat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'];

const show = (value: number | null, locale: string) => (value === null ? '–' : value.toLocaleString(locale));

// A venda mais cara numa moeda, com a ficha do pokemon que foi vendido: preço, data, nível, nota, TMs e os stats.
const TopSale = ({ currency, sale, shiny }: TopSaleProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const currencyName = t(`market.currency.${currency}`);
  return (
    <div className={styles.card}>
      <p className={styles.label}>{t(`market.result.in_${currency}`)}</p>
      {!sale && <p className={styles.muted}>{t(shiny ? 'market.top.noneShiny' : 'market.top.none', { currency: currencyName })}</p>}
      {sale && (
        <>
          <p className={styles.price}>{formatShortPrice(sale.price, locale)} {currencyName}</p>
          <p className={styles.muted}>{t('market.top.soldAt', { date: formatSaleDate(sale.at, locale) })}</p>
          <ul className={styles.tags}>
            <li>{t('common.levelShort', { level: sale.level })}</li>
            <li style={{ color: `var(--grade-${gradeBand(sale.grade)})` }}>
              {t('market.top.grade', { grade: formatGrade(sale.grade, locale) })}
            </li>
            <li className={styles.tier} style={{ '--tier-color': potencyColor(sale.potency) } as CSSProperties}>P{sale.potency}</li>
            <li className={styles.tier} style={{ '--tier-color': qualityColor(sale.quality) } as CSSProperties}>
              {t('market.top.quality', { quality: sale.quality.toLocaleString(locale, { maximumFractionDigits: 3 }) })}
            </li>
            <li className={styles.tier} style={{ '--tier-color': ivTotalColor(sale.ivTotal) } as CSSProperties}>
              {t('market.top.ivTotal', { total: sale.ivTotal })}
            </li>
            {sale.refineTotal > 0 && <li>{t('market.top.refine', { total: sale.refineTotal })}</li>}
            {sale.shiny && <li className={styles.shiny}>✨ {t('market.top.shiny')}</li>}
            {sale.zMove !== null && (
              <li className={styles.tm}>
                Z-Move
                {isPokemonType(sale.zMove) && <TypeBadge type={sale.zMove} />}
              </li>
            )}
            {sale.aoe && <li className={styles.tm}>AoE</li>}
          </ul>
          <table className={styles.stats}>
            <caption className={styles.caption}>{t('market.top.caption')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('market.top.stat')}</th>
                <th scope="col">{t('market.top.iv')}</th>
                <th scope="col">{t('market.top.value')}</th>
                <th scope="col">{t('market.top.refineColumn')}</th>
              </tr>
            </thead>
            <tbody>
              {STATS.map((stat) => (
                <tr key={stat}>
                  <th scope="row">{stat}</th>
                  <td>{show(sale.ivs[stat], locale)}</td>
                  <td>{show(sale.stats[stat], locale)}</td>
                  <td>{stat === 'SPD' ? '–' : show(sale.refine[stat as CombatStat], locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default TopSale;
