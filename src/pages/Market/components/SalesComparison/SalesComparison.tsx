import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import { formatShortPrice } from '../../../../utils/market';
import { adjustedPrice, gradeComparison } from '../../../../utils/pricing';
import type { MarketSale } from '../../../../utils/types';
import { formatGrade, gradeBand, potencyColor } from '../../../../utils/utils';
import styles from './SalesComparison.module.css';

type SalesComparisonProps = {
  name: string;
  grade: number | null;
  level: number;
  references: MarketSale[];
};

// Nome de cada venda mostrada, pela quantidade: só uma, barata e cara, ou barata, do meio e cara.
const LABELS = [['only'], ['cheapest', 'priciest'], ['cheapest', 'middle', 'priciest']] as const;

const COMPARISON_CLASSES = {
  better: styles.better,
  similar: styles.similar,
  worse: styles.worse,
};

// A ficha ao lado de vendas de verdade da espécie (a mais barata, a do meio e a mais cara), dizendo se a nota
// dela é maior ou menor que a de cada uma e quanto cada venda valeria com a nota e o nível da ficha.
const SalesComparison = ({ name, grade, level, references }: SalesComparisonProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  if (references.length === 0) return null;
  const labels = LABELS[Math.min(references.length, 3) - 1];
  return (
    <div className={styles.box}>
      <p className={styles.heading}>{t('market.compare.heading', { name })}</p>
      <ul className={styles.sales}>
        {references.map((sale, position) => {
          const comparison = gradeComparison(grade, sale.grade);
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
                <span className={styles.potency} style={{ '--potency-color': potencyColor(sale.potency) } as CSSProperties}>P{sale.potency}</span>
              </span>
              {comparison && <span className={`${styles.tag} ${COMPARISON_CLASSES[comparison]}`}>{t(`market.compare.${comparison}`)}</span>}
              <span className={styles.adjusted}>
                {t('market.compare.adjusted', { price: formatShortPrice(adjustedPrice(sale, grade, level), locale) })}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SalesComparison;
