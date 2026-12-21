import { priceFamily } from './family';
import { GEM_FLOOR_MAX, speciesKey } from './market';
import type {
  Currency, FragmentKind, FragmentSale, ListingVerdict, MarketData, MarketSale, Pokemon, PriceEstimate, PriceQuery, PriceRange,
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

// ---------- Comparação com as vendas da espécie ----------

// Com poucas vendas na família não dá para ajustar a curva do mercado. O preço sai então da comparação
// direta com as vendas da espécie: uma reta "nota → log do preço", em que as vendas de nível parecido
// com o da ficha pesam mais. A nota já resume IV, qualidade, potência e shiny; o nível conta pelo peso.

// Nível 2,7× maior ou menor que o da ficha (1 em escala de log) pesa ~60%; 7× pesa ~14%.
export const COMPARE_LEVEL_SPREAD = 1;
// No máximo ×20 por ponto de nota: com 2 ou 3 vendas, a reta pode sair torta.
export const MAX_GRADE_SLOPE = Math.log(20);
// Menor meia-largura da faixa (em log): com 2 vendas a reta passa nelas e o erro seria zero.
export const COMPARE_MIN_SPREAD = 0.2;
// Fora das notas vendidas, o preço não passa de 2× a venda mais cara nem fica abaixo da metade da mais barata.
export const COMPARE_REACH = 2;

const hasGrade = (grade: number | null): grade is number => grade !== null && grade > 0;

export const comparePrice = (sales: MarketSale[], query: PriceQuery): PriceRange | null => {
  if (sales.length === 0) return null;
  const level = Math.log(Math.max(1, query.level));
  const byGrade = hasGrade(query.grade) && sales.every((sale) => hasGrade(sale.grade));
  const points = sales.map((sale) => ({
    gap: byGrade ? sale.grade - (query.grade as number) : 0,
    value: Math.log(sale.price),
    weight: Math.exp(-((Math.log(Math.max(1, sale.level)) - level) ** 2) / (2 * COMPARE_LEVEL_SPREAD ** 2)),
  }));
  const total = points.reduce((sum, point) => sum + point.weight, 0);
  const meanGap = points.reduce((sum, point) => sum + point.weight * point.gap, 0) / total;
  const meanValue = points.reduce((sum, point) => sum + point.weight * point.value, 0) / total;
  const spreadGap = points.reduce((sum, point) => sum + point.weight * (point.gap - meanGap) ** 2, 0);
  const covariance = points.reduce((sum, point) => sum + point.weight * (point.gap - meanGap) * (point.value - meanValue), 0);
  // Nota melhor nunca deixa o pokemon mais barato.
  const slope = spreadGap > 1e-9 ? Math.min(MAX_GRADE_SLOPE, Math.max(0, covariance / spreadGap)) : 0;
  const prices = sales.map((sale) => sale.price);
  const lowest = Math.log(Math.min(...prices) / COMPARE_REACH);
  const highest = Math.log(Math.max(...prices) * COMPARE_REACH);
  // O centro é a mediana ponderada das vendas trazidas para a nota da ficha pela reta: uma venda fora da curva
  // não puxa o preço, e com todas da mesma nota é a mediana delas.
  const adjusted = weightedQuantile(points.map((point) => ({ value: point.value - slope * point.gap, weight: point.weight })), 0.5);
  const center = Math.min(highest, Math.max(lowest, adjusted));
  const residual = Math.sqrt(points.reduce((sum, point) => sum + point.weight * (point.value - (center + slope * point.gap)) ** 2, 0) / total);
  const spread = Math.max(COMPARE_MIN_SPREAD, residual);
  // Os preços do jogo são inteiros.
  return { median: Math.round(Math.exp(center)), low: Math.round(Math.exp(center - spread)), high: Math.round(Math.exp(center + spread)) };
};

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

// A venda mais parecida com a ficha: pela nota e, um pouco, pelo nível (o nível sobe treinando).
export const closestSale = (sales: MarketSale[], grade: number | null, level: number): MarketSale | null => {
  if (!hasGrade(grade) || sales.length === 0) return null;
  const distance = (sale: MarketSale) => Math.abs(sale.grade - grade)
    + 0.25 * Math.abs(Math.log(Math.max(1, sale.level)) - Math.log(Math.max(1, level)));
  return sales.reduce((best, sale) => (distance(sale) < distance(best) ? sale : best));
};

// A idade de uma venda, em dias.
const saleDay = (at: number): number => at / 86_400_000;

// Venda de pokemon com Z-Move ou AoE: o preço dela inclui o TM, então fica fora da base (o TM entra somado depois).
const hasTm = (sale: MarketSale): boolean => sale.zMove !== null || sale.aoe;

// ---------- Curva do mercado ----------

// Quanto o mercado paga por nota, nível e potência, ajustado em todas as vendas do mesmo mercado
// (Coins, Gemas ou shiny), em escala de log: +0,5 de nota multiplica o preço, não soma. A nota já resume
// os stats de nascimento (IV, qualidade, potência); o nível conta à parte, com peso extra acima do Nv 150.
export const MIN_MODEL_SALES = 20;
const RIDGE = 1; // segura os pesos quando há poucas vendas de uma potência

const features = (level: number, grade: number, potency: number): number[] => [
  1,
  grade,
  Math.log(level),
  Math.max(0, Math.log(level / 150)),
  potency === 2 ? 1 : 0,
  potency === 3 ? 1 : 0,
  potency === 4 ? 1 : 0,
  potency === 5 ? 1 : 0,
];

const dot = (weights: number[], values: number[]): number =>
  weights.reduce((sum, weight, index) => sum + weight * values[index], 0);

// Mínimos quadrados com eliminação de Gauss: são só 8 pesos.
const solve = (matrix: number[][], vector: number[]): number[] => {
  const size = vector.length;
  const rows = matrix.map((row, index) => [...row, vector[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    }
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    if (Math.abs(rows[column][column]) < 1e-12) continue;
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      rows[row] = rows[row].map((value, index) => value - factor * rows[column][index]);
    }
  }
  return rows.map((row, index) => (Math.abs(row[index]) < 1e-12 ? 0 : row[size] / row[index]));
};

const saleFeatures = (sale: MarketSale): number[] => features(sale.level, sale.grade, sale.potency);

const queryFeatures = (query: PriceQuery): number[] => features(query.level, query.grade ?? 0, query.potency ?? 1);

// Os pesos da curva; null com poucas vendas para ajustar.
export const fitCurve = (sales: MarketSale[]): number[] | null => {
  if (sales.length < MIN_MODEL_SALES) return null;
  const size = features(1, 0, 1).length;
  const matrix = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const vector = new Array<number>(size).fill(0);
  sales.forEach((sale) => {
    const values = saleFeatures(sale);
    const target = Math.log(sale.price);
    values.forEach((value, row) => {
      vector[row] += value * target;
      values.forEach((other, column) => {
        matrix[row][column] += value * other;
      });
    });
  });
  for (let index = 1; index < size; index += 1) matrix[index][index] += RIDGE;
  return solve(matrix, vector);
};

// ---------- Pesos ----------

// Cada venda do mercado conta para o preço, com um peso: a mesma espécie pesa tudo, a mesma família
// (cadeia evolutiva) bem menos, e as outras espécies quase nada, só para completar a conta. Dentro disso,
// pesam mais as de nota e nível parecidos, a mesma potência e as mais recentes.
export const WEIGHTS = {
  sameSpecies: 1,
  sameFamily: 0.5,
  otherSpecies: 0.005,
  gradeScale: 0.4, // a 0,4 de nota, o peso cai para ~60%; a 0,8, para ~14%
  levelScale: Math.log(2), // o dobro ou a metade do nível: ~60%
  otherPotency: 0.5,
  halfLifeDays: 7, // venda de uma semana atrás vale metade
};

type MarketPoint = {
  sale: MarketSale;
  species: string;
  family: string;
  day: number;
  residual: number; // quanto a venda saiu acima (+) ou abaixo (−) da curva, em log
};

type QueryPoint = {
  species: string;
  family: string;
  grade: number | null;
  level: number;
  potency: number | null;
};

const bell = (distance: number, scale: number): number => Math.exp(-0.5 * (distance / scale) ** 2);

// Só nota e nível: o quanto a venda se parece com o pokemon, de 0 a 1.
const likeness = (point: MarketPoint, query: QueryPoint): number => {
  const grade = query.grade === null ? 1 : bell(point.sale.grade - query.grade, WEIGHTS.gradeScale);
  return grade * bell(Math.log(point.sale.level / query.level), WEIGHTS.levelScale);
};

const weightOf = (point: MarketPoint, query: QueryPoint, newestDay: number): number => {
  const kinship = point.species === query.species
    ? WEIGHTS.sameSpecies
    : point.family === query.family ? WEIGHTS.sameFamily : WEIGHTS.otherSpecies;
  const potency = query.potency === null || point.sale.potency === query.potency ? 1 : WEIGHTS.otherPotency;
  const age = 0.5 ** ((newestDay - point.day) / WEIGHTS.halfLifeDays);
  return kinship * likeness(point, query) * potency * age;
};

// ---------- Mercado ----------

// Correção de tendência: o erro mediano das vendas dos últimos 7 dias, cada uma precificada só com as
// vendas anteriores a ela. Se o mercado anda subindo, a conta corrige para cima.
export const TREND_DAYS = 7;
export const TREND_SAMPLE = 300; // as vendas mais recentes conferidas, para a conta não pesar
export const MIN_TREND_CHECKS = 30;

type Market = {
  curve: number[];
  points: MarketPoint[];
  newestDay: number;
  correction: number; // em log; 0 quando não há vendas suficientes para medir
  spreadLow: number; // largura típica da faixa no mercado inteiro, em log, abaixo e acima do meio
  spreadHigh: number;
};

// Abaixo disso de semelhança (ex.: nenhuma venda da família a menos de ~0,7 de nota), o preço vem
// mais da curva do que de vendas parecidas, e a página avisa.
export const DISTANT_LIKENESS = 0.25;

// Com poucas vendas pesando, os quartis pulam muito: uma venda cara sozinha vira o teto da faixa.
// Abaixo disso, a largura da faixa vai se aproximando da largura típica do mercado.
export const SPREAD_PRIOR = 8;

// As vendas que contam como preço de verdade nesse mercado: sem TM e, em Gemas sem shiny, sem o piso.
const marketSales = (sales: MarketSale[], currency: Currency, shiny: boolean): MarketSale[] =>
  sales.filter((sale) => sale.currency === currency && sale.shiny === shiny && !hasTm(sale)
    && !(currency === 'gems' && !shiny && sale.price <= GEM_FLOOR_MAX));

const pointQuery = (sale: MarketSale): QueryPoint => ({
  species: speciesKey(sale.species), family: priceFamily(sale.species), grade: sale.grade, level: sale.level, potency: sale.potency,
});

// effective: quantas vendas "valem" os pesos juntos ((Σpeso)² ÷ Σpeso²): 2 vendas que pesam tudo valem 2.
// closest: a semelhança (nota e nível) da venda da espécie ou da família mais parecida, de 0 a 1.
type Residuals = {
  low: number;
  middle: number;
  high: number;
  effective: number;
  closest: number;
  species: number;
  family: number;
};

// A mediana e os quartis ponderados de quanto as vendas saíram acima ou abaixo da curva.
// null quando não há nenhuma venda da espécie nem da família: outras espécies sozinhas não dão preço.
const weightedResiduals = (points: MarketPoint[], query: QueryPoint, newestDay: number): Residuals | null => {
  let species = 0;
  let family = 0;
  let closest = 0;
  const items = points.map((point) => {
    if (point.species === query.species) species += 1;
    else if (point.family === query.family) family += 1;
    if (point.family === query.family || point.species === query.species) closest = Math.max(closest, likeness(point, query));
    return { value: point.residual, weight: weightOf(point, query, newestDay) };
  });
  if (species + family === 0) return null;
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  const squares = items.reduce((sum, item) => sum + item.weight ** 2, 0);
  return {
    low: weightedQuantile(items, 0.25),
    middle: weightedQuantile(items, 0.5),
    high: weightedQuantile(items, 0.75),
    effective: squares > 0 ? total ** 2 / squares : 0,
    closest,
    species,
    family,
  };
};

const measureTrend = (points: MarketPoint[], curve: number[], newestDay: number): number => {
  const recent = points
    .filter((point) => newestDay - point.day <= TREND_DAYS)
    .sort((first, second) => second.day - first.day)
    .slice(0, TREND_SAMPLE);
  const errors = recent.flatMap((target) => {
    const earlier = points.filter((point) => point.day < target.day);
    const residuals = weightedResiduals(earlier, pointQuery(target.sale), target.day);
    if (!residuals) return [];
    const predicted = dot(curve, saleFeatures(target.sale)) + residuals.middle;
    return [Math.log(target.sale.price) - predicted];
  });
  return errors.length >= MIN_TREND_CHECKS ? median(errors) : 0;
};

const buildMarket = (sales: MarketSale[]): Market | null => {
  const curve = fitCurve(sales);
  if (!curve) return null;
  const points = sales.map((sale) => ({
    sale,
    species: speciesKey(sale.species),
    family: priceFamily(sale.species),
    day: saleDay(sale.at),
    residual: Math.log(sale.price) - dot(curve, saleFeatures(sale)),
  }));
  const newestDay = points.reduce((newest, point) => Math.max(newest, point.day), -Infinity);
  const residuals = points.map((point) => point.residual).sort(ascending);
  const middle = quantile(residuals, 0.5);
  return {
    curve,
    points,
    newestDay,
    correction: measureTrend(points, curve, newestDay),
    spreadLow: middle - quantile(residuals, 0.25),
    spreadHigh: quantile(residuals, 0.75) - middle,
  };
};

// Cada mercado (Coins, Gemas, shiny) é montado uma vez e refeito só quando as vendas mudam.
const marketCache = new WeakMap<MarketSale[], Map<string, Market | null>>();

const marketFor = (sales: MarketSale[], currency: Currency, shiny: boolean): Market | null => {
  const cached = marketCache.get(sales) ?? new Map<string, Market | null>();
  marketCache.set(sales, cached);
  const key = `${currency}-${shiny}`;
  if (!cached.has(key)) cached.set(key, buildMarket(marketSales(sales, currency, shiny)));
  return cached.get(key) ?? null;
};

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

// Preço numa moeda: a curva do mercado no ponto do pokemon, mais o quanto as vendas parecidas saíram
// acima ou abaixo dela (mediana ponderada), mais a correção de tendência. A faixa são os quartis
// ponderados. Coins e Gemas nunca se misturam. Cada TM da ficha soma 10 peças pelo preço do fragmento.
export const estimatePrice = (data: MarketData, query: PriceQuery, currency: Currency): PriceEstimate | null => {
  const key = speciesKey(query.species);
  const family = priceFamily(query.species);
  const sameSpecies = data.sales.filter((sale) => sale.currency === currency && sale.shiny === query.shiny
    && speciesKey(sale.species) === key);
  const species = sameSpecies.filter((sale) => !hasTm(sale));
  const splitsFloor = currency === 'gems' && !query.shiny;
  const floor = splitsFloor ? species.filter((sale) => sale.price <= GEM_FLOOR_MAX) : [];
  const priced = splitsFloor ? species.filter((sale) => sale.price > GEM_FLOOR_MAX) : species;

  const market = marketFor(data.sales, currency, query.shiny);
  const residuals = market
    ? weightedResiduals(market.points, { species: key, family, grade: query.grade, level: query.level, potency: query.potency },
      market.newestDay)
    : null;
  let base: PriceRange;
  let method: PriceEstimate['method'];
  let speciesCount: number;
  let familyCount = 0;
  let correction: number | null = null;
  let distant = false;
  if (market && residuals) {
    const center = dot(market.curve, queryFeatures(query)) + market.correction + residuals.middle;
    const blend = (local: number, typical: number) =>
      (residuals.effective * local + SPREAD_PRIOR * typical) / (residuals.effective + SPREAD_PRIOR);
    base = {
      median: Math.exp(center),
      low: Math.exp(center - blend(residuals.middle - residuals.low, market.spreadLow)),
      high: Math.exp(center + blend(residuals.high - residuals.middle, market.spreadHigh)),
    };
    method = 'weighted';
    speciesCount = residuals.species;
    familyCount = residuals.family;
    correction = market.correction !== 0 ? Math.exp(market.correction) : null;
    distant = residuals.closest < DISTANT_LIKENESS;
  } else {
    // Mercado pequeno demais para a curva, ou a espécie só vendeu no piso: compara com as vendas da espécie.
    const compared = priced.length > 0 ? priced : floor;
    const range = comparePrice(compared, query);
    if (!range) return null;
    base = range;
    method = 'compared';
    speciesCount = compared.length;
  }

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
  const related = market ? market.points.filter((point) => point.species === key || point.family === family) : [];
  const lastSale = [...species, ...related.map((point) => point.sale)].reduce((newest, sale) => Math.max(newest, sale.at), 0);
  const withSameTms = sameSpecies
    .filter((sale) => (sale.zMove !== null) === query.zMove && sale.aoe === query.aoe && hasTm(sale))
    .map((sale) => sale.price);

  return {
    currency,
    method,
    speciesCount,
    familyCount,
    correction,
    distant,
    median: base.median + extra,
    low: base.low + extra,
    high: base.high + extra,
    base,
    tms,
    missingTms,
    lastSale,
    sameTms: withSameTms.length > 0 ? { ...rangeOf(withSameTms), count: withSameTms.length } : null,
    floor: floor.length > 0 && priced.length > 0 ? { count: floor.length, median: median(floor.map((sale) => sale.price)) } : null,
    references: referenceSales(priced.length > 0 ? priced : floor),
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

// O quanto vale "de cara", para o card do Montar time: shiny só se vende em Gemas; os outros, em Coins
// quando há vendas em Coins.
export const headlineEstimate = (data: MarketData, query: PriceQuery): PriceEstimate | null => {
  if (query.shiny) return estimatePrice(data, query, 'gems');
  return estimatePrice(data, query, 'coins') ?? estimatePrice(data, query, 'gems');
};

// O anúncio está barato? Abaixo da faixa do meio é barato; acima, caro.
export const listingVerdict = (price: number, estimate: PriceEstimate): ListingVerdict => {
  if (price < estimate.low) return 'cheap';
  if (price > estimate.high) return 'expensive';
  return 'fair';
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

// ---------- Teste contra vendas passadas ----------

export const ACCURACY_RATIO = 1.33; // "acertou" é ficar a até 25% do preço pago (×0,75 a ×1,33)

export type Backtest = { checked: number; hits: number };

// Precifica cada venda do mercado com todas as outras (sem ela) e conta em quantas o preço ficou a até
// 25% do que foi pago. A curva é a do mercado inteiro: refazê-la a cada venda não muda quase nada.
export const backtest = (sales: MarketSale[], currency: Currency, shiny: boolean): Backtest => {
  const market = marketFor(sales, currency, shiny);
  if (!market) return { checked: 0, hits: 0 };
  let checked = 0;
  let hits = 0;
  market.points.forEach((target) => {
    const others = market.points.filter((point) => point !== target);
    const residuals = weightedResiduals(others, pointQuery(target.sale), market.newestDay);
    if (!residuals) return;
    const predicted = dot(market.curve, saleFeatures(target.sale)) + market.correction + residuals.middle;
    const ratio = target.sale.price / Math.exp(predicted);
    checked += 1;
    if (ratio <= ACCURACY_RATIO && ratio >= 1 / ACCURACY_RATIO) hits += 1;
  });
  return { checked, hits };
};
