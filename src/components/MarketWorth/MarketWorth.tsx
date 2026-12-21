import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useMarketSales } from '../../hooks/useMarketSales';
import { useLocale } from '../../i18n/useLocale';
import { formatShortPrice, headlineEstimate, queryFromPokemon } from '../../utils/market';
import type { Pokemon } from '../../utils/types';
import styles from './MarketWorth.module.css';

type MarketWorthProps = {
  pokemon: Pokemon;
  level: number; // o nível do card, que pode ter mudado depois da ficha
};

// O "vale ~24M Coins" do card: só aparece quando há vendas carregadas na aba Mercado.
const MarketWorth = ({ pokemon, level }: MarketWorthProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const sales = useMarketSales();
  const estimate = useMemo(
    () => (sales.length > 0 ? headlineEstimate(sales, { ...queryFromPokemon(pokemon), level }) : null),
    [sales, pokemon, level],
  );
  if (!estimate) return null;
  return (
    <p className={styles.worth} title={t('market.worthTitle', { count: estimate.count })}>
      {t('market.worth', {
        price: formatShortPrice(estimate.median, locale),
        currency: t(`market.currency.${estimate.currency}`),
      })}
    </p>
  );
};

export default MarketWorth;
