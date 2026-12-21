import { describe, expect, it } from 'vitest';
import {
  MIN_MODEL_SALES, estimatePrice, fitModel, fragmentPrice, headlineEstimate, listingVerdict, median, predict,
} from './pricing';
import type { FragmentSale, MarketData, MarketSale, PriceQuery } from './types';

const sale = (overrides: Partial<MarketSale>): MarketSale => ({
  date: '2026-12-20 10:00',
  species: 'Gengar',
  level: 300,
  currency: 'coins',
  price: 25_000_000,
  shiny: false,
  grade: 4,
  ivTotal: 130,
  potency: 1,
  quality: 1.2,
  ...overrides,
});

const fragment = (overrides: Partial<FragmentSale>): FragmentSale => ({
  date: '2026-12-20 10:00', kind: 'zMove', currency: 'gems', price: 100, quantity: 1, ...overrides,
});

const market = (sales: MarketSale[], fragments: FragmentSale[] = []): MarketData => ({ sales, fragments });

const query: PriceQuery = { species: 'Gengar', level: 300, shiny: false, potency: 1, grade: 4, zMove: false, aoe: false };

// Mercado shiny de mentira em que cada ponto de nota multiplica o preço por 4 e o nível (20, 30 ou 40) não importa.
const shinyMarket = (): MarketSale[] => {
  const species = ['Larvitar', 'Charmander', 'Eevee', 'Buizel'];
  return species.flatMap((name, speciesIndex) => [4.5, 5, 5.5, 6, 6.5, 7].map((grade, gradeIndex) => sale({
    species: name,
    currency: 'gems',
    shiny: true,
    grade,
    level: 20 + 10 * ((gradeIndex + speciesIndex) % 3),
    price: Math.round(1000 * 4 ** (grade - 5) * (speciesIndex + 1)),
  })));
};

describe('vendas bem parecidas', () => {
  it('com 3 ou mais, o preço sai direto delas', () => {
    const sales = [20, 24, 30].map((millions) => sale({ price: millions * 1e6 }));
    const estimate = estimatePrice(market([...sales, sale({ level: 2000, price: 500e6 })]), query, 'coins');
    expect(estimate).toMatchObject({ method: 'close', count: 3, median: 24e6, low: 22e6, high: 27e6 });
  });

  it('nunca mistura Coins com Gemas nem shiny com normal', () => {
    const sales = [sale({ currency: 'gems', price: 300 }), sale({ shiny: true, currency: 'gems', price: 5000 })];
    expect(estimatePrice(market(sales), query, 'coins')).toBeNull();
    expect(estimatePrice(market(sales), query, 'gems')?.median).toBe(300);
  });

  it('em Gemas, conta o piso à parte', () => {
    const sales = [2, 3, 4, 200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const estimate = estimatePrice(market(sales), query, 'gems');
    expect(estimate).toMatchObject({ median: 250, count: 3, floor: { count: 3, median: 3 } });
  });

  it('ignora preço absurdo', () => {
    const sales = [20, 22, 24, 26, 5000].map((millions) => sale({ price: millions * 1e6 }));
    expect(estimatePrice(market(sales), query, 'coins')?.count).toBe(4);
  });
});

describe('modelo', () => {
  it('precisa de vendas suficientes no mercado', () => {
    expect(fitModel(shinyMarket().slice(0, MIN_MODEL_SALES - 1))).toBeNull();
  });

  it('aprende quanto a nota muda o preço', () => {
    const model = fitModel(shinyMarket());
    if (!model) throw new Error('sem modelo');
    const shinyQuery = { ...query, species: 'Larvitar', shiny: true, level: 58 };
    const low = predict(model, { ...shinyQuery, grade: 5 });
    const high = predict(model, { ...shinyQuery, grade: 6 });
    if (!low || !high) throw new Error('sem previsão');
    expect(high.median / low.median).toBeGreaterThan(3);
    expect(high.median / low.median).toBeLessThan(5);
    expect(predict(model, { ...shinyQuery, species: 'Pikachu' })).toBeNull();
  });

  it('sem vendas bem parecidas, usa o modelo em vez de juntar notas diferentes', () => {
    const estimate = estimatePrice(market(shinyMarket()), { ...query, species: 'Larvitar', shiny: true, level: 58, grade: 6.9 }, 'gems');
    expect(estimate?.method).toBe('model');
    // Larvitar nota 7 vendeu por 16.000; a mediana da espécie seria ~2.000.
    expect(estimate?.median).toBeGreaterThan(8000);
    expect(estimate?.low).toBeLessThan(estimate?.median as number);
    expect(estimate?.high).toBeGreaterThan(estimate?.median as number);
  });

  it('com poucas vendas no mercado, usa a mediana da espécie', () => {
    const sales = [sale({ grade: 5 }), sale({ grade: 5.5, price: 30e6 })];
    expect(estimatePrice(market(sales), query, 'coins')).toMatchObject({ method: 'species', count: 2 });
  });
});

describe('TM', () => {
  it('soma 10 fragmentos de cada TM, na mesma moeda', () => {
    const sales = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const fragments = [fragment({ price: 90 }), fragment({ price: 100 }), fragment({ price: 110 }), fragment({ kind: 'aoe', price: 50 })];
    const estimate = estimatePrice(market(sales, fragments), { ...query, zMove: true, aoe: true }, 'gems');
    expect(estimate?.base.median).toBe(250);
    expect(estimate?.tms).toEqual([
      { kind: 'zMove', fragmentPrice: 100, total: 1000, count: 3 },
      { kind: 'aoe', fragmentPrice: 50, total: 500, count: 1 },
    ]);
    expect(estimate).toMatchObject({ median: 1750, low: 1725, high: 1775, missingTms: [] });
  });

  it('avisa quando falta preço do fragmento naquela moeda', () => {
    const sales = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const estimate = estimatePrice(market(sales, [fragment({ currency: 'coins' })]), { ...query, zMove: true }, 'gems');
    expect(estimate).toMatchObject({ median: 250, tms: [], missingTms: ['zMove'] });
  });

  it('o preço do fragmento é a mediana das vendas dele', () => {
    const fragments = [fragment({ price: 80 }), fragment({ price: 100 }), fragment({ price: 9000 }), fragment({ price: 120 })];
    expect(fragmentPrice(fragments, 'zMove', 'gems')).toEqual({ median: 100, count: 3 });
    expect(fragmentPrice(fragments, 'aoe', 'gems')).toBeNull();
  });
});

describe('preço de cara e anúncio', () => {
  it('shiny só vale em Gemas; o normal prefere Coins', () => {
    const sales = [sale({ price: 30e6 }), sale({ currency: 'gems', price: 200 }), sale({ shiny: true, currency: 'gems', price: 3000 })];
    expect(headlineEstimate(market(sales), query)?.currency).toBe('coins');
    expect(headlineEstimate(market(sales), { ...query, shiny: true })?.median).toBe(3000);
  });

  it('diz se o anúncio está barato', () => {
    const estimate = estimatePrice(market([20, 24, 30].map((millions) => sale({ price: millions * 1e6 }))), query, 'coins');
    if (!estimate) throw new Error('sem estimativa');
    expect(listingVerdict(15e6, estimate)).toBe('cheap');
    expect(listingVerdict(24e6, estimate)).toBe('fair');
    expect(listingVerdict(40e6, estimate)).toBe('expensive');
  });

  it('mediana não é média', () => {
    expect(median([1, 2, 100])).toBe(2);
  });
});
