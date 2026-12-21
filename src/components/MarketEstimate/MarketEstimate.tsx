import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import { gemsToUsd, sellerReceives } from '../../utils/commission';
import { GEM_FLOOR_MAX, MIN_COMPARABLES, formatSaleDate, formatShortPrice, listingVerdict } from '../../utils/market';
import type { Currency, PriceEstimate } from '../../utils/types';
import styles from './MarketEstimate.module.css';

type MarketEstimateProps = {
  currency: Currency;
  estimate: PriceEstimate | null;
  name: string;
  listing: number | null; // preço do anúncio digitado, quando é nesta moeda
};

const VERDICT_CLASSES = {
  cheap: styles.cheap,
  fair: styles.fair,
  expensive: styles.expensive,
};

// O preço numa moeda: a mediana, a faixa do meio, o que cai para quem vende e de onde veio a conta.
const MarketEstimate = ({ currency, estimate, name, listing }: MarketEstimateProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const short = (value: number) => formatShortPrice(value, locale);
  const title = <p className={styles.label}>{t(`market.result.in_${currency}`)}</p>;

  if (!estimate) {
    return (
      <div className={styles.card}>
        {title}
        <p className={styles.muted}>{t('market.result.noSales', { name, currency: t(`market.currency.${currency}`) })}</p>
      </div>
    );
  }

  const net = sellerReceives(estimate.median, currency);
  const verdict = listing !== null ? listingVerdict(listing, estimate) : null;
  return (
    <div className={styles.card}>
      {title}
      <p className={styles.price}>~{short(estimate.median)}</p>
      <p className={styles.detail}>{t('market.result.range', { low: short(estimate.low), high: short(estimate.high) })}</p>
      <p className={styles.detail}>
        {currency === 'coins'
          ? t('market.result.receivesCoins', { net: short(net) })
          : t('market.result.receivesGems', {
            net: short(net),
            usd: gemsToUsd(net).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          })}
      </p>
      {verdict && listing !== null && (
        <p className={`${styles.verdict} ${VERDICT_CLASSES[verdict]}`}>{t(`market.result.${verdict}`, { price: short(listing) })}</p>
      )}
      <p className={styles.muted}>
        {t('market.result.basis', {
          count: estimate.count,
          step: t(`market.step.${estimate.step}`),
          date: formatSaleDate(estimate.lastSale, locale),
        })}
      </p>
      {estimate.count < MIN_COMPARABLES && <p className={styles.muted}>{t('market.result.few')}</p>}
      {estimate.floor && (
        <p className={styles.muted}>{t('market.result.floor', { count: estimate.floor.count, max: GEM_FLOOR_MAX })}</p>
      )}
    </div>
  );
};

export default MarketEstimate;
