import { priceFamily } from './family';
import { GEM_FLOOR_MAX, speciesKey } from './market';
import type {
  Currency, FragmentKind, FragmentSale, MarketData, MarketSale, Pokemon, PriceEstimate, PriceQuery, PriceRange,
  TmValue,
} from './types';

// ---------- Estatística ----------

export const quantile = (sorted: number[], fraction: number): number => {
  if (sorted.length === 0) return NaN;
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
};

const ascending = (first: number, second: number): number => first - second;

export const median = (values: number[]): number => quantile([...values].sort(ascending), 0.5);

export type Weighted = { value: number; weight: number };

// O valor onde o peso acumulado passa da fração pedida: a mediana ponderada é a fração 0,5.
// Como na mediana comum, um valor absurdo não puxa o resultado.
export const weightedQuantile = (items: Weighted[], fraction: number): number => {
  const sorted = items.filter((item) => item.weight > 0).sort((first, second) => first.value - second.value);
  const total = sorted.reduce((sum, item) => sum + item.weight, 0);
  if (total === 0) return NaN;
  let accumulated = 0;
  for (const item of sorted) {
    accumulated += item.weight;
    if (accumulated >= fraction * total) return item.value;
  }
  return sorted[sorted.length - 1].value;
};

// Venda 8× acima ou abaixo da mediana do grupo é erro de digitação ou acerto entre amigos.
export const OUTLIER_FACTOR = 8;

const trimOutliers = (prices: number[]): number[] => {
  if (prices.length < 4) return prices;
  const middle = median(prices);
  return prices.filter((price) => price <= middle * OUTLIER_FACTOR && price >= middle / OUTLIER_FACTOR);
};

const rangeOf = (prices: number[]): PriceRange => {
  const sorted = [...prices].sort(ascending);
  return { median: quantile(sorted, 0.5), low: quantile(sorted, 0.25), high: quantile(sorted, 0.75) };
};

// ---------- Ajuste pela nota e pelo nível ----------

// Cada venda é trazida para a nota e o nível da ficha, e o preço é a mediana dessas vendas ajustadas.
// Os fatores vêm das vendas reais do Histórico global, escolhidos por quanto acertam cada venda a partir
// das outras da mesma espécie (ver o README). Cada mercado tem a sua regra:
// - Coins (e Gemas sem shiny, que ainda tem vendas demais no ruído para medir a própria): cada ponto de
//   nota multiplica o preço por e^0,6 ≈ 1,8; até o Nv 400 o nível quase não muda o preço (sobe rápido
//   treinando) e, acima dele, cada vez que o nível dobra o preço multiplica por 2^1,6 ≈ 3.
// - Shiny em Gemas: a nota pesa mais (e^1,2 ≈ 3,3 por ponto) e o nível quase nada (2^0,3 ≈ 1,2 por dobra).
//   Com a regra de Coins, um shiny Nv 80 levado ao Nv 3.000 saía ~27× mais caro; nas 4.392 vendas de
//   21/12/2026, a regra própria acerta 39% dos shiny a até 25% (antes, 15%), com erro típico de ×1,45 (antes, ×2,11).
export type PriceRule = { grade: number; level: number };
export const LEVEL_KNEE = 400;
export const COINS_RULE: PriceRule = { grade: 0.6, level: 1.6 };
export const SHINY_GEMS_RULE: PriceRule = { grade: 1.2, level: 0.3 };

export const priceRule = (currency: Currency, shiny: boolean): PriceRule =>
  (currency === 'gems' && shiny ? SHINY_GEMS_RULE : COINS_RULE);

// O que a regra faz com o preço: por ponto de nota e por dobra de nível acima do Nv 400.
export const ruleMultipliers = (rule: PriceRule): { perGrade: number; perDoubling: number } => ({
  perGrade: Math.exp(rule.grade),
  perDoubling: 2 ** rule.level,
});

// Peso de cada venda: a mesma espécie pesa tudo, outra espécie da família (cadeia evolutiva, com Outland e
// Mega à parte) pesa pouco, e venda de uma semana atrás vale metade.
export const WEIGHTS = {
  sameSpecies: 1,
  sameFamily: 0.1,
  halfLifeDays: 7,
};

const hasGrade = (grade: number | null): grade is number => grade !== null && grade > 0;

// Quanto o nível acima do joelho pesa, em log.
const levelTerm = (level: number, rule: PriceRule): number =>
  rule.level * Math.max(0, Math.log(Math.max(1, level) / LEVEL_KNEE));

export type GradeAndLevel = { grade: number | null; level: number };

// Quanto o preço muda indo de uma nota e nível para outros, pela regra (sem nota num dos lados, só o nível conta).
export const ruleRatio = (from: GradeAndLevel, to: GradeAndLevel, rule: PriceRule = COINS_RULE): number => {
  const gradeGap = hasGrade(to.grade) && hasGrade(from.grade) ? to.grade - from.grade : 0;
  return Math.exp(rule.grade * gradeGap + levelTerm(to.level, rule) - levelTerm(from.level, rule));
};

// O preço que a venda teria com a nota e o nível da ficha, pela regra do mercado dela.
export const adjustedPrice = (sale: MarketSale, grade: number | null, level: number): number =>
  sale.price * ruleRatio(sale, { grade, level }, priceRule(sale.currency, sale.shiny));

// A mais barata, a do meio e a mais cara (sem repetir), da mais barata para a mais cara.
export const referenceSales = (sales: MarketSale[]): MarketSale[] => {
  const sorted = [...sales].sort((first, other) => first.price - other.price);
  if (sorted.length <= 3) return sorted;
  return [sorted[0], sorted[Math.floor((sorted.length - 1) / 2)], sorted[sorted.length - 1]];
};

// Nota da ficha contra a de uma venda: diferença de até 0,1 é parecida. null sem nota para comparar.
export const SIMILAR_GRADE = 0.1;

export const gradeComparison = (grade: number | null, saleGrade: number): 'better' | 'similar' | 'worse' | null => {
  if (!hasGrade(grade) || !hasGrade(saleGrade)) return null;
  if (grade - saleGrade > SIMILAR_GRADE) return 'better';
  if (saleGrade - grade > SIMILAR_GRADE) return 'worse';
  return 'similar';
};

// A idade de uma venda, em dias.
const saleDay = (at: number): number => at / 86_400_000;

// Venda de pokemon com Z-Move ou AoE: o preço dela inclui o TM, então fica fora da base (o TM entra somado depois).
const hasTm = (sale: MarketSale): boolean => sale.zMove !== null || sale.aoe;

// ---------- Fragmentos ----------

// Wiki (Peças → discos): 10 peças iguais viram o Z-Move ou o disco AoE.
export const FRAGMENTS_PER_TM = 10;

export const fragmentPrice = (
  fragments: FragmentSale[], kind: FragmentKind, currency: Currency,
): { median: number; count: number } | null => {
  const prices = trimOutliers(fragments.filter((sale) => sale.kind === kind && sale.currency === currency).map((sale) => sale.price));
  return prices.length > 0 ? { median: median(prices), count: prices.length } : null;
};

const TM_KINDS: FragmentKind[] = ['zMove', 'aoe'];

// ---------- Preço ----------

// Preço numa moeda: a mediana ponderada das vendas sem TM ajustadas para a nota e o nível da ficha; a faixa
// são os quartis ponderados. Coins e Gemas nunca se misturam. Cada TM da ficha soma 10 peças pelo preço do fragmento.
export const estimatePrice = (data: MarketData, query: PriceQuery, currency: Currency): PriceEstimate | null => {
  const key = speciesKey(query.species);
  const family = priceFamily(query.species);
  const sameMarket = data.sales.filter((sale) => sale.currency === currency && sale.shiny === query.shiny);
  const sameSpecies = sameMarket.filter((sale) => speciesKey(sale.species) === key);
  const species = sameSpecies.filter((sale) => !hasTm(sale));
  const splitsFloor = currency === 'gems' && !query.shiny;
  const floor = splitsFloor ? species.filter((sale) => sale.price <= GEM_FLOOR_MAX) : [];
  const priced = splitsFloor ? species.filter((sale) => sale.price > GEM_FLOOR_MAX) : species;
  // Outras espécies da família entram com pouco peso, para ajudar quando a espécie vendeu pouco.
  const relatives = sameMarket.filter((sale) => !hasTm(sale) && speciesKey(sale.species) !== key
    && priceFamily(sale.species) === family && !(splitsFloor && sale.price <= GEM_FLOOR_MAX));
  // Se a espécie só vendeu no piso, o piso é o preço.
  const own = priced.length > 0 ? priced : floor;
  const counted = [...own, ...relatives];
  if (counted.length === 0) return null;

  const newestDay = Math.max(...counted.map((sale) => saleDay(sale.at)));
  const items = counted.map((sale) => ({
    value: Math.log(adjustedPrice(sale, query.grade, query.level)),
    weight: (speciesKey(sale.species) === key ? WEIGHTS.sameSpecies : WEIGHTS.sameFamily)
      * 0.5 ** ((newestDay - saleDay(sale.at)) / WEIGHTS.halfLifeDays),
  }));
  const price = (fraction: number) => Math.round(Math.exp(weightedQuantile(items, fraction)));
  const base: PriceRange = { median: price(0.5), low: price(0.25), high: price(0.75) };

  const tms: TmValue[] = [];
  const missingTms: FragmentKind[] = [];
  // Um Z-Move e um AoE são feitos de 10 fragmentos cada: cada um sobe o preço em 10 vezes a mediana do fragmento.
  // Vale para os dois, para mostrar quanto cada TM somaria; só os da ficha entram no total.
  TM_KINDS.forEach((kind) => {
    const onSheet = query[kind];
    const fragment = fragmentPrice(data.fragments, kind, currency);
    if (!fragment) {
      if (onSheet) missingTms.push(kind);
      return;
    }
    tms.push({ kind, fragmentPrice: fragment.median, total: fragment.median * FRAGMENTS_PER_TM, count: fragment.count, onSheet });
  });
  const extra = tms.filter((tm) => tm.onSheet).reduce((sum, tm) => sum + tm.total, 0);
  const lastSale = counted.reduce((newest, sale) => Math.max(newest, sale.at), 0);
  const withSameTms = sameSpecies
    .filter((sale) => (sale.zMove !== null) === query.zMove && sale.aoe === query.aoe && hasTm(sale))
    .map((sale) => sale.price);

  return {
    currency,
    speciesCount: own.length,
    familyCount: relatives.length,
    // Nenhuma venda da própria espécie: o preço vem só da família.
    distant: own.length === 0,
    median: base.median + extra,
    low: base.low + extra,
    high: base.high + extra,
    base,
    tms,
    missingTms,
    lastSale,
    rule: priceRule(currency, query.shiny),
    sameTms: withSameTms.length > 0 ? { ...rangeOf(withSameTms), count: withSameTms.length } : null,
    floor: floor.length > 0 && priced.length > 0 ? { count: floor.length, median: median(floor.map((sale) => sale.price)) } : null,
    sales: own,
    references: referenceSales(own),
  };
};

// O que a ficha diz que importa para o preço.
export const queryFromPokemon = (pokemon: Pokemon): PriceQuery => ({
  species: pokemon.name,
  level: pokemon.level,
  shiny: pokemon.shiny,
  potency: pokemon.potency,
  grade: pokemon.grade,
  zMove: pokemon.zMove,
  aoe: pokemon.aoe,
});

// Só as moedas com venda; sem venda em nenhuma, ficam todas, para os cards dizerem que faltou venda.
export const onlyWithSales = <Item,>(items: Item[], hasSales: (item: Item) => boolean): Item[] => {
  const found = items.filter(hasSales);
  return found.length > 0 ? found : items;
};

// ---------- Maior venda ----------

// A venda mais cara da espécie numa moeda, nos dias que o repositório guarda (com ou sem TM): a página mostra
// a ficha dela inteira. Shiny só se compara com shiny, e o que não é shiny só com o que não é.
export const topSale = (sales: MarketSale[], species: string, currency: Currency, shiny: boolean): MarketSale | null => {
  const key = speciesKey(species);
  return sales
    .filter((sale) => sale.currency === currency && sale.shiny === shiny && speciesKey(sale.species) === key)
    .reduce<MarketSale | null>((best, sale) => (!best || sale.price > best.price ? sale : best), null);
};
