import { useSyncExternalStore } from 'react';
import { createMarketStore, emptyMarketData } from '../utils/marketStorage';
import { browserStorage } from '../utils/storage';
import type { MarketData } from '../utils/types';

// Uma lista só para a página toda: a aba Mercado carrega, o Montar time lê.
export const marketStore = createMarketStore(browserStorage);

const NO_DATA: MarketData = emptyMarketData();

export const useMarketData = (): MarketData =>
  useSyncExternalStore(marketStore.subscribe, marketStore.get, () => NO_DATA);
