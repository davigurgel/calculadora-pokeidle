import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSpeciesMarket } from '../../../../hooks/useSpeciesMarket';
import { useLocale } from '../../../../i18n/useLocale';
import { formatShortPrice } from '../../../../utils/market';
import { headlineEstimate, queryFromPokemon } from '../../../../utils/pricing';
import type { Pokemon } from '../../../../utils/types';
import styles from './MarketWorth.module.css';

const CURRENCY_KEYS = { coins: 'market.currency.coins', gems: 'market.currency.gems' } as const;

type MarketWorthProps = {
  pokemon: Pokemon;
  level: number; // o nível do card, que pode ter mudado depois da ficha
  zMove: boolean; // Z-Move e AoE também mudam no card
  aoe: boolean;
};

// O "vale ~24M Coins" do card, pelas vendas do repositório de dados: some enquanto busca e quando não há venda.
const MarketWorth = ({ pokemon, level, zMove, aoe }: MarketWorthProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const market = useSpeciesMarket(pokemon.name);
  const data = market.status === 'ready' ? market.market.data : null;
  const estimate = useMemo(
    () => (data ? headlineEstimate(data, { ...queryFromPokemon(pokemon), level, zMove, aoe }) : null),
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
