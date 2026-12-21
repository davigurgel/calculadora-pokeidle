import { describe, expect, it } from 'vitest';
import {
  MIN_MODEL_SALES, backtest, closestSale, comparePrice, estimatePrice, fitCurve, fragmentPrice, gradeComparison, headlineEstimate,
  listingVerdict, median, referenceSales, topSale, weightedQuantile,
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

// Vendas de outras espécies, para o mercado ter vendas suficientes para a curva (preço fixo de 25M).
const filler = (count = MIN_MODEL_SALES): MarketSale[] => Array.from({ length: count }, (_, index) => sale({
  species: ['Pidgey', 'Rattata', 'Spearow', 'Zubat'][index % 4],
  grade: 3.5 + (index % 5) * 0.1,
  level: 100 + 10 * (index % 3),
}));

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

describe('preço pelas vendas pesadas', () => {
  it('a mesma espécie pesa mais que as outras', () => {
    const gengar = [20, 24, 30].map((millions) => sale({ price: millions * 1e6 }));
    const others = filler().map((item) => ({ ...item, price: 200e6 }));
    const estimate = estimatePrice(market([...gengar, ...others]), query, 'coins');
    expect(estimate?.method).toBe('weighted');
    expect(estimate?.speciesCount).toBe(3);
    expect(estimate?.median).toBeGreaterThan(15e6);
    expect(estimate?.median).toBeLessThan(40e6);
  });

  it('a família ajuda quando a espécie não tem vendas; outras espécies sozinhas, não', () => {
    const tyranitar = [30, 32, 34].map((millions) => sale({ species: 'Tyranitar', grade: 4, price: millions * 1e6 }));
    const data = market([...tyranitar, ...filler()]);
    const larvitar = estimatePrice(data, { ...query, species: 'Larvitar' }, 'coins');
    expect(larvitar).toMatchObject({ speciesCount: 0, familyCount: 3 });
    expect(larvitar?.median).toBeGreaterThan(26e6);
    expect(estimatePrice(data, { ...query, species: 'Mewtwo' }, 'coins')).toBeNull();
  });

  it('venda recente pesa mais que venda antiga', () => {
    const old = [10, 10, 10].map((millions) => sale({ at: when('2026-12-01 10:00'), price: millions * 1e6 }));
    const recent = [30, 30].map((millions) => sale({ at: when('2026-12-20 10:00'), price: millions * 1e6 }));
    const filled = filler().map((item) => ({ ...item, at: when('2026-12-10 10:00') }));
    expect(estimatePrice(market([...old, ...recent, ...filled]), query, 'coins')?.median).toBeGreaterThan(20e6);
  });

  it('nunca mistura Coins com Gemas nem shiny com normal', () => {
    const sales = [sale({ currency: 'gems', price: 300 }), sale({ shiny: true, currency: 'gems', price: 5000 })];
    expect(estimatePrice(market(sales), query, 'coins')).toBeNull();
    expect(estimatePrice(market(sales), query, 'gems')?.median).toBe(300);
  });

  it('em Gemas, conta o piso à parte', () => {
    const sales = [2, 3, 4, 200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const estimate = estimatePrice(market(sales), query, 'gems');
    expect(estimate).toMatchObject({ method: 'compared', speciesCount: 3, floor: { count: 3, median: 3 } });
  });

  it('com poucas vendas no mercado, usa a mediana da espécie', () => {
    const sales = [sale({ grade: 5 }), sale({ grade: 5.5, price: 30e6 })];
    expect(estimatePrice(market(sales), query, 'coins')).toMatchObject({ method: 'compared', speciesCount: 2 });
  });
});

describe('curva do mercado', () => {
  it('precisa de vendas suficientes', () => {
    expect(fitCurve(shinyMarket().slice(0, MIN_MODEL_SALES - 1))).toBeNull();
  });

  it('aprende quanto a nota muda o preço, e não junta notas diferentes', () => {
    const shinyQuery = { ...query, species: 'Larvitar', shiny: true, level: 30 };
    const data = market(shinyMarket());
    const low = estimatePrice(data, { ...shinyQuery, grade: 5 }, 'gems');
    const high = estimatePrice(data, { ...shinyQuery, grade: 6.9 }, 'gems');
    // Larvitar nota 5 vendeu por 1.000 e nota 7 por 16.000.
    expect(low?.median).toBeLessThan(2000);
    expect(high?.median).toBeGreaterThan(8000);
    expect(high?.low).toBeLessThan(high?.median as number);
    expect(high?.high).toBeGreaterThan(high?.median as number);
  });

  it('avisa quando nenhuma venda da espécie ou da família tem nota e nível perto', () => {
    const data = market(shinyMarket());
    const shinyQuery = { ...query, species: 'Larvitar', shiny: true, level: 30 };
    expect(estimatePrice(data, { ...shinyQuery, grade: 6 }, 'gems')?.distant).toBe(false);
    expect(estimatePrice(data, { ...shinyQuery, grade: 9.5 }, 'gems')?.distant).toBe(true);
  });
});

describe('correção de tendência', () => {
  // 40 vendas por dia, de 1 a 10 de dezembro, com o mercado inteiro pagando 10% a mais a cada dia:
  // a conta, feita só com vendas anteriores, fica sempre um pouco abaixo.
  const trending = (): MarketSale[] => Array.from({ length: 400 }, (_, index) => {
    const day = 1 + Math.floor(index / 40);
    return sale({
      species: ['Pidgey', 'Rattata', 'Spearow', 'Zubat'][index % 4],
      at: when(`2026-12-${String(day).padStart(2, '0')} ${String(index % 24).padStart(2, '0')}:00`),
      grade: 3.5 + (index % 5) * 0.1,
      price: Math.round(25e6 * 1.1 ** day),
    });
  });

  it('corrige para cima quando as vendas recentes saem acima da conta', () => {
    const estimate = estimatePrice(market(trending()), { ...query, species: 'Pidgey', level: 300 }, 'coins');
    expect(estimate?.correction).toBeGreaterThan(1.1);
  });

  it('sem vendas suficientes para medir, não corrige', () => {
    const estimate = estimatePrice(market([sale({}), ...filler()]), query, 'coins');
    expect(estimate?.correction).toBeNull();
  });
});

describe('teste contra vendas passadas', () => {
  it('acerta quase tudo num mercado sem ruído', () => {
    const result = backtest(shinyMarket(), 'gems', true);
    expect(result.checked).toBe(24);
    expect(result.hits / result.checked).toBeGreaterThan(0.6);
  });

  it('sem curva, não testa', () => {
    expect(backtest([sale({})], 'coins', false)).toEqual({ checked: 0, hits: 0 });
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
    expect(estimate).toMatchObject({ median: 1750, low: 1705, high: 1805, missingTms: [] });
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

  it('fica mais perto da venda de nota parecida', () => {
    const range = comparePrice(larvitar, larvitarQuery) as { median: number; low: number; high: number };
    expect(range.median).toBeGreaterThan(5000);
    expect(range.median).toBeLessThan(21_780);
    expect(range.high / range.low).toBeLessThan(4);
  });

  it('nota maior nunca sai mais barata', () => {
    const cheaper = comparePrice(larvitar, { ...larvitarQuery, grade: 5.5 })?.median ?? 0;
    const pricier = comparePrice(larvitar, { ...larvitarQuery, grade: 6.1 })?.median ?? 0;
    expect(pricier).toBeGreaterThan(cheaper);
    // Vendas em que a nota maior saiu mais barata não viram reta ao contrário.
    const upsideDown = [sale({ grade: 5, price: 900 }), sale({ grade: 6, price: 100 })];
    expect(comparePrice(upsideDown, { ...query, grade: 6 })?.median).toBe(comparePrice(upsideDown, { ...query, grade: 5 })?.median);
  });

  it('não passa de 2× a venda mais cara nem da metade da mais barata', () => {
    expect(comparePrice(larvitar, { ...larvitarQuery, grade: 9.5 })?.median).toBeLessThanOrEqual(43_560);
    expect(comparePrice(larvitar, { ...larvitarQuery, grade: 1 })?.median).toBeGreaterThanOrEqual(500);
  });

  it('sem nota, as vendas de nível parecido pesam mais', () => {
    const sales = [sale({ level: 50, price: 100 }), sale({ level: 60, price: 120 }), sale({ level: 1000, price: 900 })];
    expect(comparePrice(sales, { ...query, grade: null, level: 55 })?.median).toBe(120);
    expect(comparePrice(sales, { ...query, grade: null, level: 900 })?.median).toBe(900);
    expect(comparePrice([], query)).toBeNull();
  });

  it('mostra a mais barata, a do meio e a mais cara', () => {
    const sales = [500, 100, 300, 200, 400].map((price) => sale({ price }));
    expect(referenceSales(sales).map((item) => item.price)).toEqual([100, 300, 500]);
    expect(referenceSales(sales.slice(0, 2)).map((item) => item.price)).toEqual([100, 500]);
  });

  it('compara a nota e acha a venda mais parecida', () => {
    expect(gradeComparison(5.945, 5.302)).toBe('better');
    expect(gradeComparison(5.945, 6.0)).toBe('similar');
    expect(gradeComparison(5.945, 6.217)).toBe('worse');
    expect(gradeComparison(null, 6)).toBeNull();
    expect(closestSale(larvitar, 5.945, 58)?.price).toBe(21_780);
    expect(closestSale(larvitar, null, 58)).toBeNull();
  });

  it('com poucas vendas na família, o preço da ficha sai da comparação', () => {
    const estimate = estimatePrice(market(larvitar), larvitarQuery, 'gems');
    expect(estimate?.method).toBe('compared');
    expect(estimate?.references.map((item) => item.price)).toEqual([1000, 2500, 21_780]);
    expect(estimate?.median).toBe(comparePrice(larvitar, larvitarQuery)?.median);
  });
});
