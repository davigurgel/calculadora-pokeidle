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

// ---------- Vendas bem parecidas ----------

// Com pelo menos 3 vendas assim, o preço sai direto delas.
export const MIN_COMPARABLES = 3;
export const CLOSE_GRADE_GAP = 0.15;
export const CLOSE_LEVEL_RATIO = 1.5;

const isClose = (sale: MarketSale, query: PriceQuery): boolean => {
  if (query.potency !== null && sale.potency !== query.potency) return false;
  if (query.grade !== null && Math.abs(sale.grade - query.grade) > CLOSE_GRADE_GAP) return false;
  const ratio = sale.level / query.level;
  return ratio <= CLOSE_LEVEL_RATIO && ratio >= 1 / CLOSE_LEVEL_RATIO;
};

// ---------- Modelo ----------

// Sem vendas bem parecidas, o preço vem de um modelo ajustado em todas as vendas do mesmo mercado
// (Coins, Gemas ou shiny): quanto a nota, o nível e a potência mudam o preço, e quanto a espécie
// costuma valer a mais ou a menos. A nota já resume os stats de nascimento (IV, qualidade, potência);
// o nível conta à parte, com um peso extra acima do Nv 150. Tudo em escala de log: +0,5 de nota
// multiplica o preço, não soma.
export const MIN_MODEL_SALES = 20;
const RIDGE = 1; // segura os pesos quando há poucas vendas de uma potência
const SPECIES_SHRINK = 2; // espécie com 1 ou 2 vendas puxa pouco o preço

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

type SpeciesOffset = { sum: number; count: number };

export type PriceModel = {
  weights: number[];
  offsets: Map<string, SpeciesOffset>;
  spreadLow: number; // quanto as vendas costumam ficar abaixo do previsto (log)
  spreadHigh: number;
};

const saleFeatures = (sale: MarketSale): number[] => features(sale.level, sale.grade, sale.potency);

export const fitModel = (sales: MarketSale[]): PriceModel | null => {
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
  const weights = solve(matrix, vector);

  const offsets = new Map<string, SpeciesOffset>();
  sales.forEach((sale) => {
    const key = speciesKey(sale.species);
    const offset = offsets.get(key) ?? { sum: 0, count: 0 };
    offset.sum += Math.log(sale.price) - dot(weights, saleFeatures(sale));
    offset.count += 1;
    offsets.set(key, offset);
  });
  const residuals = sales.map((sale) => {
    const offset = offsets.get(speciesKey(sale.species)) as SpeciesOffset;
    return Math.log(sale.price) - dot(weights, saleFeatures(sale)) - offset.sum / (offset.count + SPECIES_SHRINK);
  }).sort(ascending);
  return { weights, offsets, spreadLow: quantile(residuals, 0.25), spreadHigh: quantile(residuals, 0.75) };
};

export const predict = (model: PriceModel, query: PriceQuery): PriceRange | null => {
  const offset = model.offsets.get(speciesKey(query.species));
  if (!offset) return null;
  const center = dot(model.weights, features(query.level, query.grade ?? 0, query.potency ?? 1))
    + offset.sum / (offset.count + SPECIES_SHRINK);
  return {
    median: Math.exp(center),
    low: Math.exp(center + model.spreadLow),
    high: Math.exp(center + model.spreadHigh),
  };
};

// Cada mercado (Coins, Gemas, shiny) tem o seu modelo; o ajuste é refeito só quando as vendas mudam.
const modelCache = new WeakMap<MarketSale[], Map<string, PriceModel | null>>();

// As vendas que contam como preço de verdade nesse mercado: em Gemas sem shiny, o piso fica de fora.
const marketSales = (sales: MarketSale[], currency: Currency, shiny: boolean): MarketSale[] =>
  sales.filter((sale) => sale.currency === currency && sale.shiny === shiny
    && !(currency === 'gems' && !shiny && sale.price <= GEM_FLOOR_MAX));

const modelFor = (sales: MarketSale[], currency: Currency, shiny: boolean): PriceModel | null => {
  const cached = modelCache.get(sales) ?? new Map<string, PriceModel | null>();
  modelCache.set(sales, cached);
  const key = `${currency}-${shiny}`;
  if (!cached.has(key)) cached.set(key, fitModel(marketSales(sales, currency, shiny)));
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

// Preço numa moeda: das vendas bem parecidas quando há 3 ou mais; senão, do modelo. Coins e Gemas
// nunca se misturam. Cada TM da ficha soma 10 peças pelo preço do fragmento nesta moeda.
export const estimatePrice = (data: MarketData, query: PriceQuery, currency: Currency): PriceEstimate | null => {
  const key = speciesKey(query.species);
  const species = data.sales.filter((sale) => sale.currency === currency && sale.shiny === query.shiny
    && speciesKey(sale.species) === key);
  if (species.length === 0) return null;
  const splitsFloor = currency === 'gems' && !query.shiny;
  const floor = splitsFloor ? species.filter((sale) => sale.price <= GEM_FLOOR_MAX) : [];
  const priced = splitsFloor ? species.filter((sale) => sale.price > GEM_FLOOR_MAX) : species;

  const close = trimOutliers(priced.filter((sale) => isClose(sale, query)).map((sale) => sale.price));
  const model = modelFor(data.sales, currency, query.shiny);
  const predicted = model ? predict(model, query) : null;
  let base: PriceRange;
  let method: PriceEstimate['method'];
  let count: number;
  if (close.length >= MIN_COMPARABLES) {
    base = rangeOf(close);
    method = 'close';
    count = close.length;
  } else if (predicted && priced.length > 0) {
    base = predicted;
    method = 'model';
    count = priced.length;
  } else {
    // Mercado pequeno demais para o modelo, ou a espécie só vendeu no piso.
    const prices = trimOutliers((priced.length > 0 ? priced : floor).map((sale) => sale.price));
    base = rangeOf(prices);
    method = 'species';
    count = prices.length;
  }

  const wanted = TM_KINDS.filter((kind) => query[kind]);
  const tms: TmValue[] = [];
  const missingTms: FragmentKind[] = [];
  wanted.forEach((kind) => {
    const fragment = fragmentPrice(data.fragments, kind, currency);
    if (!fragment) {
      missingTms.push(kind);
      return;
    }
    tms.push({ kind, fragmentPrice: fragment.median, total: fragment.median * FRAGMENTS_PER_TM, count: fragment.count });
  });
  const extra = tms.reduce((sum, tm) => sum + tm.total, 0);

  return {
    currency,
    method,
    count,
    median: base.median + extra,
    low: base.low + extra,
    high: base.high + extra,
    base,
    tms,
    missingTms,
    lastSale: species.map((sale) => sale.date).sort().reverse()[0],
    floor: floor.length > 0 && priced.length > 0 ? { count: floor.length, median: median(floor.map((sale) => sale.price)) } : null,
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
