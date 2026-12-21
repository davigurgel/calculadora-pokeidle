import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import { gemsToUsd, sellerReceives } from '../../../../utils/commission';
import { GEM_FLOOR_MAX, formatSaleDate, formatShortPrice } from '../../../../utils/market';
import { FRAGMENTS_PER_TM, ruleMultipliers } from '../../../../utils/pricing';
import type { Currency, FragmentKind, PriceEstimate } from '../../../../utils/types';
import SalesComparison from '../SalesComparison/SalesComparison';
import styles from './MarketEstimate.module.css';

type MarketEstimateProps = {
  currency: Currency;
  estimate: PriceEstimate | null;
  name: string;
  grade: number | null;
  level: number;
  shiny: boolean;
};

// Com menos vendas que isso, a mediana da espécie é só uma pista.
const FEW_SALES = 3;

// Com o TM na ficha, quanto ele pesa no preço deste pokemon; sem, quanto somaria.
const TM_KEYS = { zMove: 'market.result.tmZMove', aoe: 'market.result.tmAoe' } as const satisfies Record<FragmentKind, string>;
const IMPACT_KEYS = {
  zMove: 'market.result.tmZMoveImpact',
  aoe: 'market.result.tmAoeImpact',
} as const satisfies Record<FragmentKind, string>;
const MISSING_KEYS = {
  zMove: 'market.result.missingZMove',
  aoe: 'market.result.missingAoe',
} as const satisfies Record<FragmentKind, string>;

// O preço numa moeda: a mediana, a faixa do meio, o que cada TM soma, o que cai para quem vende e de onde veio a conta.
const MarketEstimate = ({ currency, estimate, name, grade, level, shiny }: MarketEstimateProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const short = (value: number) => formatShortPrice(value, locale);
  const oneDecimal = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 1 });
  const currencyName = t(`market.currency.${currency}`);
  const title = <p className={styles.label}>{t(`market.result.in_${currency}`)}</p>;

  if (!estimate) {
    return (
      <div className={styles.card}>
        {title}
        <p className={styles.muted}>{t(shiny ? 'market.result.noSalesShiny' : 'market.result.noSales', { name, currency: currencyName })}</p>
      </div>
    );
  }

  const net = sellerReceives(estimate.median, currency);
  const multipliers = ruleMultipliers(estimate.rule);
  const hasTms = estimate.tms.length > 0 || estimate.missingTms.length > 0;
  const sheetTms = estimate.tms.filter((tm) => tm.onSheet);
  return (
    <div className={styles.card}>
      {title}
      <p className={styles.price}>~{short(estimate.median)}</p>
      <p className={styles.detail}>{t('market.result.range', { low: short(estimate.low), high: short(estimate.high) })}</p>
      <SalesComparison name={name} grade={grade} level={level} references={estimate.references} />
      {hasTms && (
        <div className={styles.calculation}>
          <p className={styles.calculationHeading}>{t('market.result.tmHeading')}</p>
          <ul className={styles.parts}>
            {estimate.tms.map((tm) => (
              <li key={tm.kind}>
                {t((tm.onSheet ? IMPACT_KEYS : TM_KEYS)[tm.kind], { total: short(tm.total), currency: currencyName })}
                <span className={styles.pieces}>
                  {t('market.result.tmPieces', { pieces: FRAGMENTS_PER_TM, fragment: short(tm.fragmentPrice), count: tm.count })}
                </span>
              </li>
            ))}
          </ul>
          {sheetTms.length > 1 && (
            <p className={styles.combined}>
              {t('market.result.tmsImpact', {
                total: short(sheetTms.reduce((sum, tm) => sum + tm.total, 0)),
                currency: currencyName,
              })}
            </p>
          )}
          {sheetTms.length > 0 && (
            <p className={styles.total}>
              {t('market.result.withTms', { base: short(estimate.base.median), total: short(estimate.median) })}
            </p>
          )}
          {estimate.missingTms.map((kind) => (
            <p key={kind} className={styles.warning}>{t(MISSING_KEYS[kind], { currency: currencyName })}</p>
          ))}
          {estimate.sameTms && (
            <p className={styles.muted}>
              {t('market.result.sameTms', {
                name,
                median: short(estimate.sameTms.median),
                low: short(estimate.sameTms.low),
                high: short(estimate.sameTms.high),
                count: estimate.sameTms.count,
              })}
            </p>
          )}
          <p className={styles.muted}>{t('market.result.tmNote')}</p>
        </div>
      )}
      <p className={styles.detail}>
        {currency === 'coins'
          ? t('market.result.receivesCoins', { net: short(net) })
          : t('market.result.receivesGems', {
            net: short(net),
            usd: gemsToUsd(net).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          })}
      </p>
      {estimate.distant && <p className={styles.warning}>{t('market.result.distant')}</p>}
      <p className={styles.muted}>
        {/* Shiny em Gemas tem a regra própria, em que o nível quase não pesa (ver pricing.ts). */}
        {t(currency === 'gems' && shiny ? 'market.methodFlat' : 'market.method', {
          perGrade: oneDecimal(multipliers.perGrade),
          perDoubling: oneDecimal(multipliers.perDoubling),
        })}
      </p>
      <p className={styles.muted}>
        {t('market.result.basis', {
          species: estimate.speciesCount,
          family: estimate.familyCount,
          date: formatSaleDate(estimate.lastSale, locale),
        })}
      </p>
      {estimate.speciesCount < FEW_SALES && <p className={styles.muted}>{t('market.result.few')}</p>}
      {currency === 'gems' && !shiny && <p className={styles.muted}>{t('market.result.gemsSpread')}</p>}
      {estimate.floor && (
        <p className={styles.muted}>{t('market.result.floor', { count: estimate.floor.count, max: GEM_FLOOR_MAX })}</p>
      )}
    </div>
  );
};

export default MarketEstimate;
