import { describe, expect, it } from 'vitest';
import { gradeChart, gradeDomain, levelChart, linearTicks, logDomain, logTicks, scaleFraction } from './priceChart';
import { COINS_RULE } from './pricing';
import type { MarketSale, PriceEstimate } from './types';

const NO_STATS = { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null };

let nextId = 1;

const sale = (overrides: Partial<MarketSale>): MarketSale => ({
  id: nextId++,
  at: Date.UTC(2026, 11, 20, 10),
  species: 'Larvitar',
  level: 100,
  currency: 'gems',
  price: 1000,
  shiny: true,
  grade: 5,
  ivTotal: 120,
  potency: 1,
  quality: 1.2,
  zMove: null,
  aoe: false,
  ivs: NO_STATS,
  stats: NO_STATS,
  refine: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null },
  refineTotal: 0,
  ...overrides,
});

const estimate = (sales: MarketSale[], median: number): PriceEstimate => ({
  currency: 'gems',
  speciesCount: sales.length,
  familyCount: 0,
  distant: false,
  median,
  low: median,
  high: median,
  base: { median, low: median, high: median },
  tms: [],
  missingTms: [],
  lastSale: 0,
  rule: COINS_RULE,
  sameTms: null,
  floor: null,
  sales,
  references: [],
});

describe('escalas', () => {
  it('acha a posição do valor, em log ou não', () => {
    expect(scaleFraction(5, { min: 0, max: 10 }, 'linear')).toBe(0.5);
    expect(scaleFraction(100, { min: 10, max: 1000 }, 'log')).toBeCloseTo(0.5);
  });

  it('marca 1, 2 e 5 de cada potência de 10, e menos quando a faixa é larga', () => {
    expect(logTicks({ min: 700, max: 30_000 })).toEqual([1000, 2000, 5000, 10_000, 20_000]);
    expect(logTicks({ min: 15, max: 50e9 })).toEqual([100, 10_000, 1e6, 1e8, 1e10]);
    expect(logTicks({ min: 700, max: 1e9 })).toEqual([1000, 1e5, 1e7, 1e9]);
  });

  it('a nota anda em passos redondos', () => {
    expect(linearTicks({ min: 5, max: 7 })).toEqual([5, 5.5, 6, 6.5, 7]);
    expect(linearTicks({ min: 2, max: 9 })).toEqual([2, 4, 6, 8]);
  });

  it('deixa folga em volta dos valores', () => {
    expect(gradeDomain([5.302, 6.7])).toEqual({ min: 5, max: 7 });
    expect(logDomain([1000, 2000])).toEqual({ min: 1000 / 1.4, max: 2800 });
    expect(logDomain([1], 1).min).toBe(1);
  });
});

describe('gráfico de nota', () => {
  it('põe cada venda no nível da ficha e a linha da regra passando pelo preço da conta', () => {
    const sales = [sale({ grade: 5, level: 100, price: 1000 }), sale({ grade: 6, level: 800, price: 9000 })];
    const chart = gradeChart(estimate(sales, 1500), 5.5, 100);
    expect(chart?.xKind).toBe('linear');
    // A venda de Nv 800 cai para o Nv 100 da ficha: dividida por 2^1,6.
    expect(chart?.points.map((point) => Math.round(point.y))).toEqual([1000, Math.round(9000 / 2 ** 1.6)]);
    expect(chart?.yours).toEqual({ x: 5.5, y: 1500 });
    const atYours = chart?.rule?.find((point) => Math.abs(point.x - 5.5) < 1e-9);
    expect(atYours?.y).toBeCloseTo(1500);
    // Cada ponto de nota multiplica a linha por e^0,6.
    const first = chart?.rule?.[0];
    const last = chart?.rule?.[chart.rule.length - 1];
    if (!first || !last) throw new Error('sem linha');
    expect(last.y / first.y).toBeCloseTo(Math.exp(0.6 * (last.x - first.x)));
  });

  it('sem nota na ficha, mostra só as vendas', () => {
    const chart = gradeChart(estimate([sale({})], 1000), null, 100);
    expect(chart).toMatchObject({ yours: null, rule: null });
    expect(gradeChart(estimate([], 1000), 5, 100)).toBeNull();
  });
});

describe('gráfico de nível', () => {
  it('põe cada venda na nota da ficha e marca o Nv 400', () => {
    const sales = [sale({ grade: 5, level: 50 }), sale({ grade: 6, level: 900, price: 20_000 })];
    const chart = levelChart(estimate(sales, 1200), 5, 58);
    expect(chart?.xKind).toBe('log');
    expect(chart?.points[1].y).toBeCloseTo(20_000 / Math.exp(0.6));
    expect(chart?.knee).toBe(400);
    // Até o Nv 400 a regra é reta; acima, sobe.
    const flat = chart?.rule?.filter((point) => point.x <= 400) ?? [];
    expect(flat.every((point) => Math.abs(point.y - 1200) < 1e-6)).toBe(true);
    const rising = chart?.rule?.filter((point) => point.x > 400) ?? [];
    expect(rising.every((point) => point.y > 1200)).toBe(true);
  });

  it('sem vendas, não há gráfico; e o Nv 400 só aparece quando cabe', () => {
    expect(levelChart(estimate([], 1000), 5, 58)).toBeNull();
    expect(levelChart(estimate([sale({ level: 20 }), sale({ level: 60 })], 1000), 5, 58)?.knee).toBeNull();
  });
});
