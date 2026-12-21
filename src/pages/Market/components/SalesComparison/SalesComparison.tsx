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

const WINNER_CLASSES: Record<StatDuel['winner'], string> = {
  yours: styles.yoursWins,
  sold: styles.soldWins,
  tie: styles.tie,
};

const WINNER_KEYS = {
  yours: 'market.compare.yoursBigger',
  sold: 'market.compare.soldBigger',
  tie: 'market.compare.tie',
} as const satisfies Record<StatDuel['winner'], string>;

// A ficha ao lado de vendas de verdade da espécie (a mais barata, a do meio e a mais cara): stat por stat,
// como na aba Comparar, quem tem mais (o seu ou o vendido, levado ao nível do seu) e quanto a mais, e
// quanto a venda valeria com a nota e o nível da ficha.
const SalesComparison = ({ pokemon, references }: SalesComparisonProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  if (references.length === 0) return null;
  const labels = LABELS[Math.min(references.length, 3) - 1];
  const number = (value: number) => Math.round(value).toLocaleString(locale);
  const valueClass = (duel: StatDuel, side: 'yours' | 'sold') => (duel.winner === side ? styles.bigger : undefined);
  return (
    <div className={styles.box}>
      <p className={styles.heading}>{t('market.compare.heading', { name: pokemon.name })}</p>
      <ul className={styles.sales}>
        {references.map((sale, position) => {
          const duels = compareStats(pokemon, sale);
          return (
            <li key={sale.id} className={styles.sale}>
              <div className={styles.saleHeader}>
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
              </div>
              {duels.length > 0 && (
                <table className={styles.duels}>
                  <caption className={styles.caption}>{t('market.compare.caption', { level: pokemon.level })}</caption>
                  <colgroup>
                    <col className={styles.statColumn} />
                    <col className={styles.valueColumn} />
                    <col className={styles.valueColumn} />
                    <col />
                  </colgroup>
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
                        <td className={valueClass(duel, 'yours')}>{number(duel.yours)}</td>
                        <td className={valueClass(duel, 'sold')}>{number(duel.sold)}</td>
                        <td className={WINNER_CLASSES[duel.winner]}>
                          {t(WINNER_KEYS[duel.winner], { percent: Math.round(duel.gap * 100) })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className={styles.adjusted}>
                {t('market.compare.adjusted', {
                  price: formatShortPrice(adjustedPrice(sale, pokemon.grade, pokemon.level), locale),
                })}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SalesComparison;
