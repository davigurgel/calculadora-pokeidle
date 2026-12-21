import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import { formatShortPrice } from '../../../../utils/market';
import { closestSale, gradeComparison } from '../../../../utils/pricing';
import type { MarketSale, PriceMethod } from '../../../../utils/types';
import { formatGrade, gradeBand } from '../../../../utils/utils';
import styles from './SalesComparison.module.css';

type SalesComparisonProps = {
  name: string;
  grade: number | null;
  level: number;
  references: MarketSale[];
  method: PriceMethod;
  median: number; // o preço sem TM que saiu da conta
};

// Nome de cada venda mostrada, pela quantidade: só uma, barata e cara, ou barata, do meio e cara.
const LABELS = [['only'], ['cheapest', 'priciest'], ['cheapest', 'middle', 'priciest']] as const;

const COMPARISON_CLASSES = {
  better: styles.better,
  similar: styles.similar,
  worse: styles.worse,
};

// A ficha ao lado de vendas de verdade da espécie (a mais barata, a do meio e a mais cara), dizendo se a nota
// dela é maior ou menor que a de cada uma; com poucas vendas, é dessa comparação que o preço sai.
const SalesComparison = ({ name, grade, level, references, method, median }: SalesComparisonProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  if (references.length === 0) return null;
  const labels = LABELS[Math.min(references.length, 3) - 1];
  const closest = closestSale(references, grade, level);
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
                P{sale.potency}
              </span>
              {comparison && <span className={`${styles.tag} ${COMPARISON_CLASSES[comparison]}`}>{t(`market.compare.${comparison}`)}</span>}
            </li>
          );
        })}
      </ul>
      {method === 'compared' && closest && grade !== null && (
        <p className={styles.note}>
          {t('market.compare.closest', {
            grade: formatGrade(grade, locale),
            level,
            price: formatShortPrice(closest.price, locale),
            median: formatShortPrice(median, locale),
          })}
        </p>
      )}
    </div>
  );
};

export default SalesComparison;
