import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import { formatShortPrice } from '../../../../utils/market';
import { adjustedPrice } from '../../../../utils/pricing';
import { compareSale, joinWords } from '../../../../utils/saleComparison';
import type { SaleTrait } from '../../../../utils/saleComparison';
import type { MarketSale, Pokemon } from '../../../../utils/types';
import { formatGrade, gradeBand, potencyColor } from '../../../../utils/utils';
import styles from './SalesComparison.module.css';

type SalesComparisonProps = {
  pokemon: Pokemon;
  references: MarketSale[];
};

// Nome de cada venda mostrada, pela quantidade: só uma, barata e cara, ou barata, do meio e cara.
const LABELS = [['only'], ['cheapest', 'priciest'], ['cheapest', 'middle', 'priciest']] as const;

// Os stats ficam com o nome do jogo; o resto é traduzido.
const TRAIT_KEYS = {
  level: 'market.compare.traits.level',
  grade: 'market.compare.traits.grade',
  potency: 'market.compare.traits.potency',
  quality: 'market.compare.traits.quality',
  ivTotal: 'market.compare.traits.ivTotal',
  refine: 'market.compare.traits.refine',
  power: 'market.compare.traits.power',
  allStats: 'market.compare.traits.allStats',
} as const;

// A ficha ao lado de vendas de verdade da espécie (a mais barata, a do meio e a mais cara): em que cada
// pokemon vendido é melhor e em que é pior que o seu, como na aba Comparar, e quanto a venda valeria com a
// nota e o nível da ficha.
const SalesComparison = ({ pokemon, references }: SalesComparisonProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  if (references.length === 0) return null;
  const labels = LABELS[Math.min(references.length, 3) - 1];
  const traitName = (trait: SaleTrait): string => (trait in TRAIT_KEYS ? t(TRAIT_KEYS[trait as keyof typeof TRAIT_KEYS]) : trait);
  const names = (traits: SaleTrait[]): string => joinWords(traits.map(traitName), t('market.compare.and'));
  return (
    <div className={styles.box}>
      <p className={styles.heading}>{t('market.compare.heading', { name: pokemon.name })}</p>
      <ul className={styles.sales}>
        {references.map((sale, position) => {
          const { better, worse } = compareSale(pokemon, sale);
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
              <span className={styles.versus}>
                {better.length > 0 && (
                  <span className={styles.line}>
                    <span className={styles.betterMark} aria-hidden="true">▲</span>
                    <strong>{t('market.compare.better')}</strong>
                    {' '}
                    {names(better)}
                  </span>
                )}
                {worse.length > 0 && (
                  <span className={styles.line}>
                    <span className={styles.worseMark} aria-hidden="true">▼</span>
                    <strong>{t('market.compare.worse')}</strong>
                    {' '}
                    {names(worse)}
                  </span>
                )}
                {better.length === 0 && worse.length === 0 && (
                  <span className={styles.line}>{t('market.compare.same')}</span>
                )}
              </span>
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
