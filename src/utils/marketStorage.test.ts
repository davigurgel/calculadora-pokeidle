import { describe, expect, it, vi } from 'vitest';
import { MARKET_STORAGE_KEY, createMarketStore, deserializeMarket, loadMarket, saveMarket, serializeMarket } from './marketStorage';
import type { FragmentSale, MarketSale } from './types';

const SALE: MarketSale = {
  date: '2026-12-21 00:22', species: 'Magma Magcargo', level: 100, currency: 'coins', price: 22_000_000,
  shiny: false, grade: 3.565, ivTotal: 117, potency: 3, quality: 1.772,
};

const FRAGMENT: FragmentSale = { date: '2026-12-21 00:15', kind: 'zMove', currency: 'gems', price: 100, quantity: 3 };
const EMPTY = { sales: [], fragments: [] };

const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    data,
  };
};

describe('vendas guardadas no navegador', () => {
  it('volta igual ao que foi salvo', () => {
    const shiny = { ...SALE, currency: 'gems' as const, shiny: true, price: 1500 };
    const aoe = { ...FRAGMENT, kind: 'aoe' as const, currency: 'coins' as const };
    const data = { sales: [SALE, shiny], fragments: [FRAGMENT, aoe] };
    expect(deserializeMarket(serializeMarket(data))).toEqual(data);
  });

  it('dado corrompido ou de outra versão vira lista vazia', () => {
    expect(deserializeMarket(null)).toEqual(EMPTY);
    expect(deserializeMarket('{oops')).toEqual(EMPTY);
    expect(deserializeMarket(JSON.stringify({ version: 99, sales: [] }))).toEqual(EMPTY);
    expect(deserializeMarket(JSON.stringify({ version: 1, sales: [['x'], null], fragments: [[1]] }))).toEqual(EMPTY);
  });

  it('salva, lê e apaga quando a lista fica vazia', () => {
    const storage = memoryStorage();
    expect(saveMarket({ sales: [SALE], fragments: [] }, storage)).toBe(true);
    expect(loadMarket(storage)).toEqual({ sales: [SALE], fragments: [] });
    saveMarket(EMPTY, storage);
    expect(storage.data.has(MARKET_STORAGE_KEY)).toBe(false);
  });

  it('navegador sem armazenamento segue funcionando', () => {
    expect(loadMarket(null)).toEqual(EMPTY);
    expect(saveMarket({ sales: [SALE], fragments: [] }, null)).toBe(false);
    const full = { setItem: () => { throw new Error('cheio'); }, removeItem: () => {} };
    expect(saveMarket({ sales: [SALE], fragments: [] }, full)).toBe(false);
  });

  it('avisa quem está ouvindo quando a lista muda', () => {
    const storage = memoryStorage();
    const store = createMarketStore(() => storage);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.set({ sales: [SALE], fragments: [] });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.get()).toEqual({ sales: [SALE], fragments: [] });
    unsubscribe();
    store.set(EMPTY);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
