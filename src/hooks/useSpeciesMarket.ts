import { useEffect, useState } from 'react';
import { browserFetchJson, createMarketLoader } from '../utils/marketLoader';
import type { SpeciesMarket } from '../utils/marketLoader';
import type { RepoIndex } from '../utils/marketRepo';

// Um carregador só para a página toda: a aba Mercado e o Montar time dividem o mesmo cache.
export const marketLoader = createMarketLoader(browserFetchJson);

export type SpeciesMarketState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; market: SpeciesMarket }
  | { status: 'error' };

// As vendas da família de uma espécie, buscadas no repositório de dados. null: nada para buscar.
export const useSpeciesMarket = (species: string | null): SpeciesMarketState => {
  const [state, setState] = useState<SpeciesMarketState>({ status: 'idle' });
  useEffect(() => {
    if (!species) {
      setState({ status: 'idle' });
      return undefined;
    }
    let active = true;
    setState({ status: 'loading' });
    marketLoader.loadSpecies(species)
      .then((market) => {
        if (active) setState({ status: 'ready', market });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [species]);
  return state;
};

export type MarketIndexState =
  | { status: 'loading' }
  | { status: 'ready'; index: RepoIndex }
  | { status: 'error' };

// O índice do repositório de dados: quando foi a última publicação e quantas espécies e itens têm venda.
// retry busca de novo depois de um erro.
export const useMarketIndex = (): { state: MarketIndexState; retry: () => void } => {
  const [state, setState] = useState<MarketIndexState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    marketLoader.loadIndex()
      .then((index) => {
        if (active) setState({ status: 'ready', index });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  return { state, retry: () => setAttempt((count) => count + 1) };
};
