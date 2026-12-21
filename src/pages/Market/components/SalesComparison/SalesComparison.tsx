import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import { formatShortPrice } from '../../../../utils/market';
import { adjustedPrice } from '../../../../utils/pricing';
import { compareStats } from '../../../../utils/saleComparison';
import type { StatDuel } from '../../../../utils/saleComparison';
import type { MarketSale, Pokemon } from '../../../../utils/types';
import { formatGrade, gradeBand, potencyColor } from '../../../../utils/utils';
import styles from './SalesComparison.module.css';

type SalesComparisonProps = {
  pokemon: Pokemon;
  references: MarketSale[];
};

// Nome de cada venda mostrada, pela quantidade: só uma, barata e cara, ou barata, do meio e cara.
const LABELS = [['only'], ['cheapest', 'priciest'], ['cheapest', 'middle', 'priciest']] as const;

const RESULT_CLASSES: Record<StatDuel['result'], string> = {
  wins: styles.wins,
  loses: styles.loses,
  tie: styles.tie,
};

const RESULT_MARKS: Record<StatDuel['result'], string> = {
  wins: '▲',
  loses: '▼',
  tie: '=',
};

// A ficha ao lado de vendas de verdade da espécie (a mais barata, a do meio e a mais cara): stat por stat,
// como na aba Comparar, em que o seu ganha e em que perde do pokemon vendido (levado ao nível do seu), e
// quanto a venda valeria com a nota e o nível da ficha.
const SalesComparison = ({ pokemon, references }: SalesComparisonProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  if (references.length === 0) return null;
  const labels = LABELS[Math.min(references.length, 3) - 1];
  const number = (value: number) => Math.round(value).toLocaleString(locale);
  const percent = (gap: number) => `${gap > 0 ? '+' : '−'}${Math.round(Math.abs(gap) * 100)}%`;
  const resultText = (duel: StatDuel) =>
    (duel.result === 'tie' ? t('market.compare.tie') : t(`market.compare.${duel.result}`, { gap: percent(duel.gap) }));
  return (
    <div className={styles.box}>
      <p className={styles.heading}>{t('market.compare.heading', { name: pokemon.name })}</p>
      <ul className={styles.sales}>
        {references.map((sale, position) => {
          const duels = compareStats(pokemon, sale);
          return (
            <li key={sale.id} className={styles.sale}>
              <span className={styles.label}>{t(`market.compare.${labels[position]}`)}</span>
              <span className={styles.price}>{formatShortPrice(sale.price, locale)}</span>
              <span className={styles.details}>
                {t('common.levelShort', { level: sale.level })}
                {' · '}
                <span style={{ color: `var(--grade-${gradeBand(sale.grade)})` }}>
                  {t('market.top.grade', { grade: formatGrade(sale.grade, locale) })}
                </span>
                {' · '}
                <span className={styles.tier} style={{ '--tier-color': potencyColor(sale.potency) } as CSSProperties}>P{sale.potency}</span>
              </span>
              {duels.length > 0 && (
                <table className={styles.duels}>
                  <caption className={styles.caption}>{t('market.compare.caption', { level: pokemon.level })}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t('market.compare.stat')}</th>
                      <th scope="col">{t('market.compare.yours')}</th>
                      <th scope="col">{t('market.compare.sold')}</th>
                      <th scope="col">{t('market.compare.result')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {duels.map((duel) => (
                      <tr key={duel.stat}>
                        <th scope="row">{duel.stat}</th>
                        <td>{number(duel.yours)}</td>
                        <td>{number(duel.sold)}</td>
                        <td className={RESULT_CLASSES[duel.result]}>
                          <span className={styles.mark} aria-hidden="true">{RESULT_MARKS[duel.result]}</span>
                          {resultText(duel)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <span className={styles.adjusted}>
                {t('market.compare.adjusted', {
                  price: formatShortPrice(adjustedPrice(sale, pokemon.grade, pokemon.level), locale),
                })}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SalesComparison;
