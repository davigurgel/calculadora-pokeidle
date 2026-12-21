import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useMarketData } from '../../hooks/useMarketData';
import { useLocale } from '../../i18n/useLocale';
import { formatShortPrice } from '../../utils/market';
import { headlineEstimate, queryFromPokemon } from '../../utils/pricing';
import type { Pokemon } from '../../utils/types';
import styles from './MarketWorth.module.css';

const CURRENCY_KEYS = { coins: 'market.currency.coins', gems: 'market.currency.gems' } as const;

type MarketWorthProps = {
  pokemon: Pokemon;
  level: number; // o nível do card, que pode ter mudado depois da ficha
  zMove: boolean; // Z-Move e AoE também mudam no card
  aoe: boolean;
};

// O "vale ~24M Coins" do card: só aparece quando há vendas carregadas na aba Mercado.
const MarketWorth = ({ pokemon, level, zMove, aoe }: MarketWorthProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const data = useMarketData();
  const estimate = useMemo(
    () => (data.sales.length > 0 ? headlineEstimate(data, { ...queryFromPokemon(pokemon), level, zMove, aoe }) : null),
    [data, pokemon, level, zMove, aoe],
  );
  if (!estimate) return null;
  return (
    <p className={styles.worth} title={t('market.worthTitle', { count: estimate.speciesCount })}>
      {t('market.worth', {
        price: formatShortPrice(estimate.median, locale),
        currency: t(CURRENCY_KEYS[estimate.currency]),
      })}
    </p>
  );
};

export default MarketWorth;
