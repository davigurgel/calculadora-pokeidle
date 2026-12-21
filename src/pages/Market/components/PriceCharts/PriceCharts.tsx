import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import { formatSaleDate, formatShortPrice } from '../../../../utils/market';
import { gradeChart, levelChart } from '../../../../utils/priceChart';
import type { ChartPoint } from '../../../../utils/priceChart';
import type { Currency, PriceEstimate } from '../../../../utils/types';
import { formatGrade } from '../../../../utils/utils';
import ScatterChart from '../ScatterChart/ScatterChart';
import styles from './PriceCharts.module.css';

type PriceChartsProps = {
  name: string;
  grade: number | null;
  level: number;
  estimates: { currency: Currency; estimate: PriceEstimate | null }[];
};

// Gráficos de como a nota e o nível mexem no preço, em cada moeda com venda: as vendas da espécie, a regra
// da conta e o pokemon da ficha. Uma tabela com as mesmas vendas fica logo abaixo, para quem não lê o gráfico.
// Como a dica diz o preço que o ponto mostra, conforme o gráfico.
type ShownAsKey = 'market.chart.atYourLevel' | 'market.chart.atYourGrade' | 'market.chart.asSold';

const PriceCharts = ({ name, grade, level, estimates }: PriceChartsProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const withSales = estimates.filter((entry): entry is { currency: Currency; estimate: PriceEstimate } => (
    entry.estimate !== null && entry.estimate.sales.length > 0
  ));
  if (withSales.length === 0) return null;

  const short = (value: number) => formatShortPrice(value, locale);
  const gradeTick = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const levelTick = (value: number) => short(value);
  const hasGrade = grade !== null && grade > 0;
  const describe = (shownAs: ShownAsKey) => (point: ChartPoint) => [
    t('market.chart.paid', { price: short(point.sale.price) }),
    t('market.chart.saleDetails', { grade: formatGrade(point.sale.grade, locale), level: point.sale.level, potency: point.sale.potency }),
    t(shownAs, { price: short(point.y) }),
    formatSaleDate(point.sale.at, locale),
  ];

  return (
    <div className={styles.section}>
      <h3 className={styles.heading}>{t('market.chart.heading', { name })}</h3>
      <p className={styles.intro}>{t('market.chart.intro', { name })}</p>
      {withSales.map(({ currency, estimate }) => {
        const byGrade = gradeChart(estimate, grade, level);
        const byLevel = levelChart(estimate, grade, level);
        const sorted = [...estimate.sales].sort((first, other) => other.price - first.price);
        return (
          <div key={currency} className={styles.card}>
            <p className={styles.label}>{t(`market.result.in_${currency}`)}</p>
            <ul className={styles.legend}>
              <li className={styles.legendItem}><span className={styles.saleKey} />{t('market.chart.legendSales', { name })}</li>
              <li className={styles.legendItem}><span className={styles.yoursKey} />{t('market.chart.legendYours')}</li>
              <li className={styles.legendItem}><span className={styles.ruleKey} />{t('market.chart.legendRule')}</li>
            </ul>
            <div className={styles.charts}>
              {byGrade && (
                <ScatterChart
                  title={t('market.chart.gradeTitle')} caption={t('market.chart.gradeCaption', { level })}
                  chart={byGrade} formatX={gradeTick} formatY={short}
                  describe={describe('market.chart.atYourLevel')} yoursLabel={t('market.chart.yours')} kneeLabel={t('market.chart.knee')}
                />
              )}
              {byLevel && (
                <ScatterChart
                  title={t('market.chart.levelTitle')}
                  caption={hasGrade ? t('market.chart.levelCaption', { grade: formatGrade(grade, locale) }) : t('market.chart.levelCaptionNoGrade')}
                  chart={byLevel} formatX={levelTick} formatY={short}
                  describe={describe(hasGrade ? 'market.chart.atYourGrade' : 'market.chart.asSold')}
                  yoursLabel={t('market.chart.yours')} kneeLabel={t('market.chart.knee')}
                />
              )}
            </div>
            <details className={styles.details}>
              <summary>{t('market.chart.table', { count: sorted.length })}</summary>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t('market.chart.columnPrice')}</th>
                    <th>{t('market.chart.columnGrade')}</th>
                    <th>{t('market.chart.columnLevel')}</th>
                    <th>{t('market.chart.columnPotency')}</th>
                    <th>{t('market.chart.columnDate')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((sale) => (
                    <tr key={sale.id}>
                      <td>{short(sale.price)}</td>
                      <td>{formatGrade(sale.grade, locale)}</td>
                      <td>{sale.level}</td>
                      <td>P{sale.potency}</td>
                      <td>{formatSaleDate(sale.at, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>
        );
      })}
    </div>
  );
};

export default PriceCharts;
