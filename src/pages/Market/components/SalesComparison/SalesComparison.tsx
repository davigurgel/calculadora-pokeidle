import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import { formatShortPrice } from '../../../../utils/market';
import { adjustedPrice } from '../../../../utils/pricing';
import { compareStats } from '../../../../utils/saleComparison';
import type { StatDuel } from '../../../../utils/saleComparison';
import type { MarketSale, Pokemon } from '../../../../utils/types';
import { ALL_STATS, formatGrade, gradeBand, potencyColor } from '../../../../utils/utils';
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

// A ficha ao lado de vendas de verdade da espécie (a mais barata, a do meio e a mais cara) numa tabela só:
// uma linha por stat e uma coluna por venda, com o valor do vendido levado ao nível do seu, quem tem mais e
// quanto a mais. Embaixo, quanto cada venda valeria com a nota e o nível da ficha. No celular as vendas
// não cabem lado a lado: botões escolhem qual coluna aparece.
const SalesComparison = ({ pokemon, references }: SalesComparisonProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const [selected, setSelected] = useState(0);
  if (references.length === 0) return null;
  const labels = LABELS[Math.min(references.length, 3) - 1];
  const shown = Math.min(selected, references.length - 1);
  const number = (value: number) => Math.round(value).toLocaleString(locale);
  const duelsBySale = references.map((sale) => new Map(compareStats(pokemon, sale).map((duel) => [duel.stat, duel])));
  const stats = ALL_STATS.filter((stat) => duelsBySale.some((duels) => duels.has(stat)));
  const saleClass = (position: number) => (position === shown ? styles.saleColumn : `${styles.saleColumn} ${styles.hidden}`);

  return (
    <div className={styles.box}>
      <p className={styles.heading}>{t('market.compare.heading', { name: pokemon.name })}</p>
      {references.length > 1 && (
        <div className={styles.picker} role="group" aria-label={t('market.compare.pick')}>
          {references.map((sale, position) => (
            <button
              key={sale.id}
              type="button"
              className={styles.pickerButton}
              aria-pressed={position === shown}
              onClick={() => setSelected(position)}
            >
              {t(`market.compare.${labels[position]}`)}
              <span className={styles.pickerPrice}>{formatShortPrice(sale.price, locale)}</span>
            </button>
          ))}
        </div>
      )}
      <div className={styles.scroller}>
        <table className={styles.duels}>
          <caption className={styles.caption}>{t('market.compare.caption', { level: pokemon.level })}</caption>
          <thead>
            <tr>
              <th scope="col" className={styles.statColumn}>{t('market.compare.stat')}</th>
              <th scope="col" className={styles.yoursColumn}>{t('market.compare.yours')}</th>
              {references.map((sale, position) => (
                <th key={sale.id} scope="col" className={saleClass(position)}>
                  <span className={styles.label}>{t(`market.compare.${labels[position]}`)}</span>
                  <span className={styles.price}>{formatShortPrice(sale.price, locale)}</span>
                  <span className={styles.details}>
                    {t('common.levelShort', { level: sale.level })}
                    {' · '}
                    <span style={{ color: `var(--grade-${gradeBand(sale.grade)})` }}>
                      {t('market.top.grade', { grade: formatGrade(sale.grade, locale) })}
                    </span>
                    {' · '}
                    <span className={styles.tier} style={{ '--tier-color': potencyColor(sale.potency) } as CSSProperties}>
                      P{sale.potency}
                    </span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.map((stat) => (
              <tr key={stat}>
                <th scope="row" className={styles.statColumn}>{stat}</th>
                <td className={styles.yoursColumn}>
                  {number(pokemon.stats[stat])}
                </td>
                {duelsBySale.map((duels, position) => {
                  const duel = duels.get(stat);
                  return (
                    <td key={references[position].id} className={saleClass(position)}>
                      {duel ? (
                        <>
                          <span className={duel.winner === 'sold' ? styles.bigger : undefined}>{number(duel.sold)}</span>
                          <span className={`${styles.verdict} ${WINNER_CLASSES[duel.winner]}`}>
                            {t(WINNER_KEYS[duel.winner], { percent: Math.round(duel.gap * 100) })}
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2} className={styles.adjustedLabel}>{t('market.compare.adjusted')}</th>
              {references.map((sale, position) => (
                <td key={sale.id} className={saleClass(position)}>
                  ~{formatShortPrice(adjustedPrice(sale, pokemon.grade, pokemon.level), locale)}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default SalesComparison;
