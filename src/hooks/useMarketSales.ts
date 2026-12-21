import { useSyncExternalStore } from 'react';
import { createSalesStore } from '../utils/marketStorage';
import { browserStorage } from '../utils/storage';
import type { MarketSale } from '../utils/types';

// Uma lista só para a página toda: a aba Mercado carrega, o Montar time lê.
export const salesStore = createSalesStore(browserStorage);

const NO_SALES: MarketSale[] = [];

export const useMarketSales = (): MarketSale[] =>
  useSyncExternalStore(salesStore.subscribe, salesStore.get, () => NO_SALES);
