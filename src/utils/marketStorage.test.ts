import { describe, expect, it, vi } from 'vitest';
import { MARKET_STORAGE_KEY, createSalesStore, deserializeSales, loadSales, saveSales, serializeSales } from './marketStorage';
import type { MarketSale } from './types';

const SALE: MarketSale = {
  date: '2026-12-21 00:22', species: 'Magma Magcargo', level: 100, currency: 'coins', price: 22_000_000,
  shiny: false, grade: 3.565, ivTotal: 117, potency: 3, quality: 1.772,
};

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
    expect(deserializeSales(serializeSales([SALE, shiny]))).toEqual([SALE, shiny]);
  });

  it('dado corrompido ou de outra versão vira lista vazia', () => {
    expect(deserializeSales(null)).toEqual([]);
    expect(deserializeSales('{oops')).toEqual([]);
    expect(deserializeSales(JSON.stringify({ version: 99, sales: [] }))).toEqual([]);
    expect(deserializeSales(JSON.stringify({ version: 1, sales: [['x'], null] }))).toEqual([]);
  });

  it('salva, lê e apaga quando a lista fica vazia', () => {
    const storage = memoryStorage();
    expect(saveSales([SALE], storage)).toBe(true);
    expect(loadSales(storage)).toEqual([SALE]);
    saveSales([], storage);
    expect(storage.data.has(MARKET_STORAGE_KEY)).toBe(false);
  });

  it('navegador sem armazenamento segue funcionando', () => {
    expect(loadSales(null)).toEqual([]);
    expect(saveSales([SALE], null)).toBe(false);
    const full = { setItem: () => { throw new Error('cheio'); }, removeItem: () => {} };
    expect(saveSales([SALE], full)).toBe(false);
  });

  it('avisa quem está ouvindo quando a lista muda', () => {
    const storage = memoryStorage();
    const store = createSalesStore(() => storage);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.set([SALE]);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.get()).toEqual([SALE]);
    unsubscribe();
    store.set([]);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
