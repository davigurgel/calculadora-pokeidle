import { describe, expect, it } from 'vitest';
import {
  COINS_RULE, SHINY_GEMS_RULE, adjustedPrice, estimatePrice, priceRule, ruleMultipliers, fragmentPrice, gradeComparison, median, onlyWithSales, referenceSales, topSale,
  weightedQuantile,
} from './pricing';
import type { FragmentSale, MarketData, MarketSale, PriceQuery } from './types';

// "2026-12-20 10:00" (UTC) em ms.
const when = (text: string): number => Date.parse(`${text.replace(' ', 'T')}:00Z`);

const NO_STATS = { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null };

let nextId = 1;

const sale = (overrides: Partial<MarketSale>): MarketSale => ({
  id: nextId++,
  at: when('2026-12-20 10:00'),
  species: 'Gengar',
  level: 300,
  currency: 'coins',
  price: 25_000_000,
  shiny: false,
  grade: 4,
  ivTotal: 130,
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

const fragment = (overrides: Partial<FragmentSale>): FragmentSale => ({
  id: nextId++, at: when('2026-12-20 10:00'), kind: 'zMove', currency: 'gems', price: 100, quantity: 1, ...overrides,
});

const market = (sales: MarketSale[], fragments: FragmentSale[] = []): MarketData => ({ sales, fragments });

const query: PriceQuery = { species: 'Gengar', level: 300, shiny: false, potency: 1, grade: 4, zMove: false, aoe: false };

// Vendas de outras espécies, fora da família do Gengar (preço fixo de 25M).
const filler = (count = 20): MarketSale[] => Array.from({ length: count }, (_, index) => sale({
  species: ['Pidgey', 'Rattata', 'Spearow', 'Zubat'][index % 4],
  grade: 3.5 + (index % 5) * 0.1,
  level: 100 + 10 * (index % 3),
}));

describe('mediana ponderada', () => {
  it('segue o peso, não a quantidade', () => {
    expect(weightedQuantile([{ value: 1, weight: 1 }, { value: 2, weight: 1 }, { value: 3, weight: 1 }], 0.5)).toBe(2);
    expect(weightedQuantile([{ value: 1, weight: 5 }, { value: 2, weight: 1 }, { value: 100, weight: 1 }], 0.5)).toBe(1);
    expect(weightedQuantile([], 0.5)).toBeNaN();
  });

  it('mediana comum não é média', () => {
    expect(median([1, 2, 100])).toBe(2);
  });
});

describe('ajuste pela nota e pelo nível', () => {
  it('cada ponto de nota multiplica o preço por e^0,6', () => {
    expect(adjustedPrice(sale({ price: 1000, grade: 5 }), 6, 300)).toBeCloseTo(1000 * Math.exp(0.6));
    expect(adjustedPrice(sale({ price: 1000, grade: 5 }), 4, 300)).toBeCloseTo(1000 / Math.exp(0.6));
  });

  it('até o Nv 400 o nível não muda o preço; acima, dobrar o nível multiplica por 2^1,6', () => {
    expect(adjustedPrice(sale({ price: 1000, level: 20 }), 4, 390)).toBeCloseTo(1000);
    expect(adjustedPrice(sale({ price: 1000, level: 400 }), 4, 800)).toBeCloseTo(1000 * 2 ** 1.6);
    expect(adjustedPrice(sale({ price: 1000, level: 1600 }), 4, 800)).toBeCloseTo(1000 / 2 ** 1.6);
    expect(adjustedPrice(sale({ price: 1000, level: 800 }), 4, 100)).toBeCloseTo(1000 / 2 ** 1.6);
  });

  it('sem nota na ficha ou na venda, só o nível conta', () => {
    expect(adjustedPrice(sale({ price: 1000, grade: 5 }), null, 300)).toBeCloseTo(1000);
    expect(adjustedPrice(sale({ price: 1000, grade: 0 }), 6, 300)).toBeCloseTo(1000);
  });
});

describe('preço pelas vendas ajustadas', () => {
  it('é a mediana das vendas da espécie trazidas para a ficha', () => {
    const sales = [sale({ price: 1000, grade: 3 }), sale({ price: 3000, grade: 4 }), sale({ price: 9000, grade: 5 })];
    // Ajustadas para nota 4: ~549, 3.000 e ~4.939.
    const estimate = estimatePrice(market(sales), query, 'coins');
    expect(estimate).toMatchObject({ speciesCount: 3, familyCount: 0, distant: false, median: 3000 });
    expect(estimate?.low).toBeLessThan(3000);
    expect(estimate?.high).toBeGreaterThan(3000);
  });

  it('nota e nível maiores saem mais caros', () => {
    const data = market([sale({ price: 1000, grade: 4, level: 300 })]);
    expect(estimatePrice(data, { ...query, grade: 5 }, 'coins')?.median).toBe(Math.round(1000 * Math.exp(0.6)));
    expect(estimatePrice(data, { ...query, level: 800 }, 'coins')?.median).toBe(Math.round(1000 * 2 ** 1.6));
  });

  it('a mesma espécie pesa mais que a família', () => {
    const gengar = [20, 24, 30].map((millions) => sale({ price: millions * 1e6 }));
    const haunter = [200, 200, 200, 200, 200].map((millions) => sale({ species: 'Haunter', price: millions * 1e6 }));
    const estimate = estimatePrice(market([...gengar, ...haunter, ...filler()]), query, 'coins');
    expect(estimate).toMatchObject({ speciesCount: 3, familyCount: 5, median: 24e6 });
  });

  it('a família ajuda quando a espécie não tem vendas; outras espécies sozinhas, não', () => {
    const tyranitar = [30, 32, 34].map((millions) => sale({ species: 'Tyranitar', grade: 4, price: millions * 1e6 }));
    const data = market([...tyranitar, ...filler()]);
    const larvitar = estimatePrice(data, { ...query, species: 'Larvitar' }, 'coins');
    expect(larvitar).toMatchObject({ speciesCount: 0, familyCount: 3, distant: true, median: 32e6 });
    expect(estimatePrice(data, { ...query, species: 'Mewtwo' }, 'coins')).toBeNull();
  });

  it('venda recente pesa mais que venda antiga', () => {
    const old = [10, 10, 10].map((millions) => sale({ at: when('2026-12-01 10:00'), price: millions * 1e6 }));
    const recent = [30, 30].map((millions) => sale({ at: when('2026-12-20 10:00'), price: millions * 1e6 }));
    expect(estimatePrice(market([...old, ...recent]), query, 'coins')?.median).toBe(30e6);
  });

  it('nunca mistura Coins com Gemas nem shiny com normal', () => {
    const sales = [sale({ currency: 'gems', price: 300 }), sale({ shiny: true, currency: 'gems', price: 5000 })];
    expect(estimatePrice(market(sales), query, 'coins')).toBeNull();
    expect(estimatePrice(market(sales), query, 'gems')?.median).toBe(300);
  });

  it('em Gemas, conta o piso à parte', () => {
    const sales = [2, 3, 4, 200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const estimate = estimatePrice(market(sales), query, 'gems');
    expect(estimate).toMatchObject({ speciesCount: 3, median: 250, floor: { count: 3, median: 3 } });
    // Só vendas no piso: o piso é o preço.
    expect(estimatePrice(market(sales.slice(0, 3)), query, 'gems')).toMatchObject({ median: 3, floor: null });
  });
});

describe('TM', () => {
  it('soma 10 fragmentos de cada TM, na mesma moeda', () => {
    const sales = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const fragments = [fragment({ price: 90 }), fragment({ price: 100 }), fragment({ price: 110 }), fragment({ kind: 'aoe', price: 50 })];
    const estimate = estimatePrice(market(sales, fragments), { ...query, zMove: true, aoe: true }, 'gems');
    expect(estimate?.base.median).toBe(250);
    expect(estimate?.tms).toEqual([
      { kind: 'zMove', fragmentPrice: 100, total: 1000, count: 3, onSheet: true },
      { kind: 'aoe', fragmentPrice: 50, total: 500, count: 1, onSheet: true },
    ]);
    expect(estimate).toMatchObject({ median: 1750, low: 1700, high: 1800, missingTms: [] });
  });

  it('mostra quanto cada TM sobe o preço, mas só soma os da ficha', () => {
    const sales = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const fragments = [fragment({ price: 100 }), fragment({ kind: 'aoe', price: 50 })];
    const estimate = estimatePrice(market(sales, fragments), { ...query, aoe: true }, 'gems');
    expect(estimate?.tms).toEqual([
      { kind: 'zMove', fragmentPrice: 100, total: 1000, count: 1, onSheet: false },
      { kind: 'aoe', fragmentPrice: 50, total: 500, count: 1, onSheet: true },
    ]);
    expect(estimate?.median).toBe(750);
    expect(estimatePrice(market(sales, fragments), query, 'gems')).toMatchObject({ median: 250, missingTms: [] });
  });

  it('avisa quando falta preço do fragmento naquela moeda', () => {
    const sales = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const estimate = estimatePrice(market(sales, [fragment({ currency: 'coins' })]), { ...query, zMove: true }, 'gems');
    expect(estimate).toMatchObject({ median: 250, tms: [], missingTms: ['zMove'] });
  });

  it('vendas com TM ficam fora da base, mas entram na comparação com os mesmos TMs', () => {
    const plain = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const withZMove = [1900, 2100].map((price) => sale({ currency: 'gems', price, zMove: 'Ghost' }));
    const withAoe = [sale({ currency: 'gems', price: 5000, aoe: true })];
    const fragments = [fragment({ price: 100 })];
    const estimate = estimatePrice(market([...plain, ...withZMove, ...withAoe], fragments), { ...query, zMove: true }, 'gems');
    expect(estimate?.base.median).toBe(250);
    expect(estimate?.sameTms).toMatchObject({ median: 2000, count: 2 });
  });

  it('shiny não entra no preço de quem não é shiny, nem o contrário', () => {
    const plain = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const shiny = [5000, 6000, 7000].map((price) => sale({ currency: 'gems', price, shiny: true }));
    expect(estimatePrice(market([...plain, ...shiny]), query, 'gems')?.median).toBe(250);
    expect(estimatePrice(market([...plain, ...shiny]), { ...query, shiny: true }, 'gems')?.median).toBe(6000);
    const shinyWithTm = [sale({ currency: 'gems', price: 99_000, shiny: true, aoe: true })];
    expect(estimatePrice(market([...plain, ...shinyWithTm]), { ...query, aoe: true }, 'gems')?.sameTms).toBeNull();
  });

  it('sem TM na ficha não há comparação com TMs', () => {
    const sales = [200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    expect(estimatePrice(market(sales), query, 'gems')?.sameTms).toBeNull();
  });

  it('o preço do fragmento é a mediana das vendas dele', () => {
    const fragments = [fragment({ price: 80 }), fragment({ price: 100 }), fragment({ price: 9000 }), fragment({ price: 120 })];
    expect(fragmentPrice(fragments, 'zMove', 'gems')).toEqual({ median: 100, count: 3 });
    expect(fragmentPrice(fragments, 'aoe', 'gems')).toBeNull();
  });
});

describe('moedas com venda', () => {
  it('mostra só as moedas com venda; sem nenhuma, mostra todas', () => {
    const items = [{ currency: 'coins', price: null }, { currency: 'gems', price: 300 }];
    expect(onlyWithSales(items, (item) => item.price !== null).map((item) => item.currency)).toEqual(['gems']);
    expect(onlyWithSales(items, () => false)).toHaveLength(2);
  });
});

describe('topSale', () => {
  it('é a venda mais cara da espécie naquela moeda, com ou sem TM', () => {
    const best = sale({ price: 90_000_000, zMove: 'Ghost' });
    const sales = [sale({ price: 30_000_000 }), best, sale({ species: 'Pidgey', price: 500_000_000 }), sale({ currency: 'gems', price: 999 })];
    expect(topSale(sales, 'gengar', 'coins', false)).toBe(best);
    expect(topSale(sales, 'Gengar', 'gems', false)?.price).toBe(999);
    expect(topSale(sales, 'Mew', 'coins', false)).toBeNull();
  });

  it('shiny só se compara com shiny, e o que não é shiny só com o que não é', () => {
    const shiny = sale({ currency: 'gems', price: 500, shiny: true });
    const plain = sale({ currency: 'gems', price: 9000 });
    expect(topSale([shiny, plain], 'Gengar', 'gems', true)).toBe(shiny);
    expect(topSale([shiny, plain], 'Gengar', 'gems', false)).toBe(plain);
    expect(topSale([plain], 'Gengar', 'gems', true)).toBeNull();
  });
});

describe('comparação com as vendas da espécie', () => {
  // As vendas de Larvitar shiny de 21/12/2026: duas baratas de nota 5,3 e uma cara de nota 6,2.
  const larvitar = [
    sale({ species: 'Larvitar', currency: 'gems', shiny: true, level: 20, grade: 5.302, potency: 1, price: 1000 }),
    sale({ species: 'Larvitar', currency: 'gems', shiny: true, level: 216, grade: 5.292, potency: 1, price: 2500 }),
    sale({ species: 'Larvitar', currency: 'gems', shiny: true, level: 117, grade: 6.217, potency: 2, price: 21_780 }),
  ];
  const larvitarQuery: PriceQuery = { species: 'Larvitar', level: 58, shiny: true, potency: 1, grade: 5.945, zMove: false, aoe: false };

  it('mostra a mais barata, a do meio e a mais cara', () => {
    const sales = [500, 100, 300, 200, 400].map((price) => sale({ price }));
    expect(referenceSales(sales).map((item) => item.price)).toEqual([100, 300, 500]);
    expect(referenceSales(sales.slice(0, 2)).map((item) => item.price)).toEqual([100, 500]);
  });

  it('compara a nota', () => {
    expect(gradeComparison(5.945, 5.302)).toBe('better');
    expect(gradeComparison(5.945, 6.0)).toBe('similar');
    expect(gradeComparison(5.945, 6.217)).toBe('worse');
    expect(gradeComparison(null, 6)).toBeNull();
  });

  it('o Larvitar sai pela mediana das três vendas ajustadas', () => {
    const estimate = estimatePrice(market(larvitar), larvitarQuery, 'gems');
    expect(estimate?.references.map((item) => item.price)).toEqual([1000, 2500, 21_780]);
    // Shiny em Gemas: ajustadas para nota 5,945, ~2.160, ~5.470 e ~15.700 (a cara tem nota maior que a dele).
    expect(estimate?.median).toBe(Math.round(adjustedPrice(larvitar[1], 5.945, 58)));
    expect(estimate?.median).toBeGreaterThan(5000);
    expect(estimate?.median).toBeLessThan(6000);
  });
});

describe('regra de cada mercado', () => {
  it('shiny em Gemas tem a regra própria; Coins e Gemas sem shiny usam a de Coins', () => {
    expect(priceRule('gems', true)).toBe(SHINY_GEMS_RULE);
    expect(priceRule('gems', false)).toBe(COINS_RULE);
    expect(priceRule('coins', false)).toBe(COINS_RULE);
  });

  it('diz quanto cada ponto de nota e cada dobra de nível multiplicam o preço', () => {
    expect(ruleMultipliers(COINS_RULE).perGrade).toBeCloseTo(1.82, 2);
    expect(ruleMultipliers(COINS_RULE).perDoubling).toBeCloseTo(3.03, 2);
    expect(ruleMultipliers(SHINY_GEMS_RULE).perGrade).toBeCloseTo(3.32, 2);
    expect(ruleMultipliers(SHINY_GEMS_RULE).perDoubling).toBeCloseTo(1.23, 2);
  });

  it('cada venda é ajustada pela regra do mercado dela', () => {
    const coins = sale({ currency: 'coins', price: 1000, level: 400, grade: 5 });
    const shiny = sale({ currency: 'gems', shiny: true, price: 1000, level: 400, grade: 5 });
    expect(adjustedPrice(coins, 5, 800)).toBeCloseTo(1000 * 2 ** 1.6);
    expect(adjustedPrice(shiny, 5, 800)).toBeCloseTo(1000 * 2 ** 0.3);
    expect(adjustedPrice(shiny, 6, 400)).toBeCloseTo(1000 * Math.exp(1.2));
  });

  // Vendas reais de 21/12/2026. Com a regra de Coins, o Nv 80 de 30K virava ~415K no Nv 3.191 e o preço
  // saía ~17K sem o AoE; o Charizard Nv 3.446 de nota parecida tinha saído por 6,4K.
  const charizard = [
    sale({ species: 'Charizard', currency: 'gems', shiny: true, level: 2000, grade: 6.015, price: 3281 }),
    sale({ species: 'Charizard', currency: 'gems', shiny: true, level: 80, grade: 7.113, potency: 3, price: 30_000 }),
    sale({ species: 'Charizard', currency: 'gems', shiny: true, level: 3446, grade: 5.908, price: 6422 }),
    sale({ species: 'Charizard', currency: 'gems', shiny: true, level: 81, grade: 5.689, price: 2000 }),
    sale({ species: 'Charizard', currency: 'gems', shiny: true, level: 1287, grade: 6.484, price: 5600 }),
  ];

  it('o Charizard shiny Nv 3.191 não sobe com as vendas de nível baixo', () => {
    const query: PriceQuery = { species: 'Charizard', level: 3191, shiny: true, potency: 1, grade: 5.952, zMove: false, aoe: false };
    const estimate = estimatePrice(market(charizard), query, 'gems');
    expect(estimate?.rule).toBe(SHINY_GEMS_RULE);
    expect(estimate?.base.median).toBeGreaterThan(4000);
    expect(estimate?.base.median).toBeLessThan(7000);
  });
});
