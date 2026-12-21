import type {
  ComparableStep, Currency, ListingVerdict, MarketImport, MarketMerge, MarketSale, Pokemon, PriceEstimate, PriceQuery,
} from './types';

// ---------- Outland ----------

// Wiki (Outland, #2001–#2058): variantes que nunca são shiny, nascem no Nv 100 e valem bem menos.
// A Tabela de preços não traz o número da espécie, então elas são reconhecidas pelo nome.
export const OUTLAND_SPECIES: string[] = [
  'Ancient Dragonair', 'Ancient Dragonite', 'Ancient Granbull', 'Ancient Hypno', 'Ancient Meganium',
  'Ancient Pinsir', 'Ancient Pupitar', 'Ancient Xatu',
  'Banshee Mismagius',
  'Brave Aerodactyl', 'Brave Alakazam', 'Brave Arcanine', 'Brave Blastoise', 'Brave Charizard', 'Brave Clefable',
  'Brave Mantine', 'Brave Nidoking', 'Brave Nidoqueen', 'Brave Noctowl', 'Brave Steelix', 'Brave Tyranitar',
  'Brave Venusaur',
  'Brute Rhydon', 'Charged Raichu', 'Dark Crobat',
  'Enigmatic Girafarig', 'Enraged Typhlosion', 'Evil Cloyster',
  'Freezing Aurorus', 'Freezing Dewgong',
  'Furious Ampharos', 'Furious Gyarados', 'Furious Magikarp', 'Furious Magmar', 'Furious Pidgeot',
  'Furious Sandslash', 'Furious Scizor', 'Furious Scyther', 'Furious Skarmory', 'Furious Whimsicott',
  'Furious Wigglytuff',
  'Hard Golem', 'Heavy Piloswine', 'Magma Magcargo', 'Magnetic Electabuzz', 'Milch-Miltank',
  'Psy Exeggutor', 'Psy Jynx', 'Roll Donphan',
  'Taekwondo Hitmonchan', 'Taekwondo Hitmonlee', 'Taekwondo Hitmontop',
  'Toxic Toxicroak', 'Tribal Feraligatr', 'Trickmaster Gengar',
  'War Heracross', 'War Scrafty',
];

const speciesKey = (name: string): string => name.trim().replace(/\s+/g, ' ').toLowerCase();

const OUTLAND_KEYS = new Set(OUTLAND_SPECIES.map(speciesKey));

// O primeiro pedaço do nome ("Ancient", "Milch") de cada variante conhecida.
const OUTLAND_PREFIXES = new Set(OUTLAND_SPECIES.map((name) => speciesKey(name).split(/[\s-]/)[0]));

const namePrefix = (name: string): string => speciesKey(name).split(/[\s-]/)[0];

export const isOutlandSpecies = (name: string): boolean => OUTLAND_KEYS.has(speciesKey(name));

// Nome com cara de Outland que a lista não conhece: provavelmente uma variante nova.
export const looksLikeUnknownOutland = (name: string): boolean => {
  const key = speciesKey(name);
  return !OUTLAND_KEYS.has(key) && /[\s-]/.test(key) && OUTLAND_PREFIXES.has(namePrefix(name));
};

// ---------- Leitura do .csv ----------

// Wiki (Tabela de preços): o jogo baixa o que está na tela como .csv, separado por ponto e vírgula.
const COLUMNS = {
  date: ['data', 'date', 'fecha'],
  type: ['tipo', 'type'],
  item: ['item', 'ítem'],
  currency: ['moeda', 'currency', 'moneda'],
  price: ['valor unitário', 'unit price', 'unit value', 'valor unitario', 'precio unitario'],
  seller: ['vendedor', 'seller'],
  buyer: ['comprador', 'buyer'],
  level: ['nível', 'level', 'nivel'],
  shiny: ['shiny'],
  grade: ['nota', 'score', 'grade'],
  ivTotal: ['iv total', 'total iv'],
  potency: ['potência', 'potency', 'potencia'],
  quality: ['qualidade', 'quality', 'calidad'],
} as const;

type Column = keyof typeof COLUMNS;

// Venda em Coins abaixo disso não é preço: é ouro passado de uma conta para outra (2, 4, 14 Coins...).
export const MIN_COINS_PRICE = 1_000_000;

// Em Gemas, muita gente vende qualquer pokemon por quase nada: é o piso, contado à parte.
export const GEM_FLOOR_MAX = 5;

// Wiki: a Tabela de preços só mostra os últimos 30 dias.
export const MARKET_WINDOW_DAYS = 30;

const splitLine = (line: string): string[] => {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === ';' && !quoted) {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells.map((cell) => cell.trim());
};

const parseInteger = (text: string): number => {
  const digits = text.split(/[,]/)[0].replace(/[^\d]/g, '');
  return digits ? Number(digits) : NaN;
};

// "3,565" (vírgula decimal) ou "3.565": nota e qualidade.
const parseDecimal = (text: string): number => (text.trim() ? Number(text.replace(',', '.')) : NaN);

const parseCurrency = (text: string): Currency | null => {
  const value = text.toLowerCase();
  if (value.startsWith('coin') || value.startsWith('ouro') || value.startsWith('gold') || value.startsWith('oro')) return 'coins';
  if (value.startsWith('gem')) return 'gems';
  return null;
};

const isYes = (text: string): boolean => /^(sim|yes|s[ií]|true|1)$/i.test(text.trim());

// "Ancient Pupitar Nv 100" → espécie "Ancient Pupitar".
export const speciesFromItem = (item: string): string => item.replace(/\s+(?:Nv|Lv|Niv)\.?\s*[\d.,]+\s*$/i, '').trim();

// Vendedor e comprador com o mesmo começo de nick ("joao", "joao2") ou um dentro do outro: quase sempre
// é a mesma pessoa passando o pokemon entre as próprias contas, com um preço que não diz nada.
export const looksLikeSameOwner = (seller: string, buyer: string): boolean => {
  const first = seller.trim().toLowerCase();
  const second = buyer.trim().toLowerCase();
  if (!first || !second) return false;
  if (first === second) return true;
  const [shorter, longer] = first.length <= second.length ? [first, second] : [second, first];
  if (shorter.length >= 4 && longer.includes(shorter)) return true;
  let prefix = 0;
  while (prefix < shorter.length && shorter[prefix] === longer[prefix]) prefix += 1;
  return prefix >= 4;
};

const findColumns = (header: string[]): Record<Column, number> | null => {
  const names = header.map((cell) => cell.replace(/^\uFEFF/, '').trim().toLowerCase());
  const found = Object.fromEntries((Object.keys(COLUMNS) as Column[]).map((column) => [
    column,
    names.findIndex((name) => (COLUMNS[column] as readonly string[]).includes(name)),
  ])) as Record<Column, number>;
  const required: Column[] = ['date', 'item', 'currency', 'price', 'level'];
  return required.every((column) => found[column] >= 0) ? found : null;
};

// Lê o .csv da Tabela de preços. Os nicks servem só para achar troca entre contas e não saem daqui.
export const parseMarketCsv = (text: string): MarketImport => {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length === 0) return { ok: false, reason: 'empty' };
  const columns = findColumns(splitLine(lines[0]));
  if (!columns) return { ok: false, reason: 'header' };

  const sales: MarketSale[] = [];
  const unknownOutland = new Set<string>();
  let selfTrades = 0;
  let junk = 0;
  let invalid = 0;
  let otherTypes = 0;
  const cell = (cells: string[], column: Column): string => (columns[column] >= 0 ? cells[columns[column]] ?? '' : '');

  lines.slice(1).forEach((line) => {
    const cells = splitLine(line);
    const type = cell(cells, 'type');
    if (type && !/^pok[eé]mon$/i.test(type)) {
      otherTypes += 1;
      return;
    }
    const species = speciesFromItem(cell(cells, 'item'));
    const currency = parseCurrency(cell(cells, 'currency'));
    const price = parseInteger(cell(cells, 'price'));
    const level = parseInteger(cell(cells, 'level'));
    const date = cell(cells, 'date');
    if (!species || !currency || !(price > 0) || !(level > 0) || !/^\d{4}-\d{2}-\d{2}/.test(date)) {
      invalid += 1;
      return;
    }
    if (looksLikeSameOwner(cell(cells, 'seller'), cell(cells, 'buyer'))) {
      selfTrades += 1;
      return;
    }
    if (currency === 'coins' && price < MIN_COINS_PRICE) {
      junk += 1;
      return;
    }
    if (looksLikeUnknownOutland(species)) unknownOutland.add(species);
    const grade = parseDecimal(cell(cells, 'grade'));
    const quality = parseDecimal(cell(cells, 'quality'));
    const ivTotal = parseInteger(cell(cells, 'ivTotal'));
    const potency = parseInteger(cell(cells, 'potency'));
    sales.push({
      date,
      species,
      level,
      currency,
      price,
      shiny: isYes(cell(cells, 'shiny')),
      grade: Number.isFinite(grade) ? grade : 0,
      ivTotal: Number.isFinite(ivTotal) ? ivTotal : 0,
      potency: potency >= 1 && potency <= 5 ? potency : 1,
      quality: Number.isFinite(quality) ? quality : 0,
    });
  });

  return { ok: true, sales, selfTrades, junk, invalid, otherTypes, unknownOutland: [...unknownOutland].sort() };
};

// ---------- Juntar arquivos ----------

const saleKey = (sale: MarketSale): string => [
  sale.date, speciesKey(sale.species), sale.level, sale.currency, sale.price, sale.shiny ? 1 : 0,
  sale.grade, sale.ivTotal, sale.potency, sale.quality,
].join('|');

const dayNumber = (date: string): number => Math.floor(Date.parse(`${date.slice(0, 10)}T00:00:00Z`) / 86_400_000);

// Junta vendas novas às que já estavam, sem repetir: dois arquivos baixados com filtros diferentes
// costumam trazer as mesmas vendas. Fica só o que está nos últimos 30 dias da venda mais nova.
export const mergeSales = (existing: MarketSale[], incoming: MarketSale[]): MarketMerge => {
  const seen = new Set(existing.map(saleKey));
  const merged = [...existing];
  let added = 0;
  let duplicates = 0;
  incoming.forEach((sale) => {
    const key = saleKey(sale);
    if (seen.has(key)) {
      duplicates += 1;
      return;
    }
    seen.add(key);
    merged.push(sale);
    added += 1;
  });
  const newestDay = merged.reduce((newest, sale) => Math.max(newest, dayNumber(sale.date)), -Infinity);
  const recent = merged
    .filter((sale) => newestDay - dayNumber(sale.date) <= MARKET_WINDOW_DAYS)
    .sort((first, second) => (first.date < second.date ? 1 : first.date > second.date ? -1 : 0));
  return { sales: recent, added, duplicates };
};

export type MarketOverview = {
  count: number;
  coins: number;
  gems: number;
  outland: number;
  first: string;
  last: string;
};

export const marketOverview = (sales: MarketSale[]): MarketOverview | null => {
  if (sales.length === 0) return null;
  const dates = sales.map((sale) => sale.date).sort();
  return {
    count: sales.length,
    coins: sales.filter((sale) => sale.currency === 'coins').length,
    gems: sales.filter((sale) => sale.currency === 'gems').length,
    outland: sales.filter((sale) => isOutlandSpecies(sale.species)).length,
    first: dates[0],
    last: dates[dates.length - 1],
  };
};

// ---------- Preço ----------

// Abaixo disso a mediana não diz muito: a busca abre para vendas menos parecidas.
export const MIN_COMPARABLES = 3;

// Venda 8× acima ou abaixo da mediana do grupo é erro de digitação ou acerto entre amigos.
export const OUTLIER_FACTOR = 8;

type StepRule = { step: ComparableStep; gradeGap: number | null; levelRatio: number | null; samePotency: boolean };

// Do mais parecido ao mais aberto: mesma espécie, shiny e potência, nota e nível perto...
const STEP_RULES: StepRule[] = [
  { step: 'close', gradeGap: 0.15, levelRatio: 1.5, samePotency: true },
  { step: 'similar', gradeGap: 0.5, levelRatio: 2, samePotency: true },
  { step: 'potency', gradeGap: null, levelRatio: null, samePotency: true },
  { step: 'species', gradeGap: null, levelRatio: null, samePotency: false },
];

export const quantile = (sorted: number[], fraction: number): number => {
  if (sorted.length === 0) return NaN;
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
};

export const median = (values: number[]): number => quantile([...values].sort((first, second) => first - second), 0.5);

const trimOutliers = (prices: number[]): number[] => {
  if (prices.length < 4) return prices;
  const middle = median(prices);
  return prices.filter((price) => price <= middle * OUTLIER_FACTOR && price >= middle / OUTLIER_FACTOR);
};

const matchesStep = (sale: MarketSale, query: PriceQuery, rule: StepRule): boolean => {
  if (rule.samePotency && query.potency !== null && sale.potency !== query.potency) return false;
  if (rule.gradeGap !== null && query.grade !== null && Math.abs(sale.grade - query.grade) > rule.gradeGap) return false;
  if (rule.levelRatio !== null) {
    const ratio = sale.level / query.level;
    if (ratio > rule.levelRatio || ratio < 1 / rule.levelRatio) return false;
  }
  return true;
};

// Preço pelas vendas parecidas: a mediana (nunca a média, que um preço absurdo puxa) e a faixa
// do meio (de 25% a 75%). Coins e Gemas são mercados separados e nunca se misturam.
export const estimatePrice = (sales: MarketSale[], query: PriceQuery, currency: Currency): PriceEstimate | null => {
  const key = speciesKey(query.species);
  const pool = sales.filter((sale) => sale.currency === currency && sale.shiny === query.shiny && speciesKey(sale.species) === key);
  if (pool.length === 0) return null;
  const splitsFloor = currency === 'gems' && !query.shiny;

  const candidates = STEP_RULES.map((rule) => {
    const matching = pool.filter((sale) => matchesStep(sale, query, rule));
    const floor = splitsFloor ? matching.filter((sale) => sale.price <= GEM_FLOOR_MAX) : [];
    const priced = splitsFloor ? matching.filter((sale) => sale.price > GEM_FLOOR_MAX) : matching;
    return { rule, matching, floor, priced };
  });
  const enough = candidates.find((candidate) => candidate.priced.length >= MIN_COMPARABLES);
  const fallback = [...candidates].reverse().find((candidate) => candidate.priced.length > 0) ?? candidates[candidates.length - 1];
  const chosen = enough ?? fallback;
  const used = chosen.priced.length > 0 ? chosen.priced : chosen.floor;
  const prices = trimOutliers(used.map((sale) => sale.price)).sort((first, second) => first - second);
  if (prices.length === 0) return null;
  return {
    currency,
    step: chosen.rule.step,
    count: prices.length,
    median: quantile(prices, 0.5),
    low: quantile(prices, 0.25),
    high: quantile(prices, 0.75),
    lastSale: chosen.matching.map((sale) => sale.date).sort().reverse()[0],
    floor: chosen.floor.length > 0 && chosen.priced.length > 0
      ? { count: chosen.floor.length, median: median(chosen.floor.map((sale) => sale.price)) }
      : null,
  };
};

// O que a ficha diz que importa para o preço.
export const queryFromPokemon = (pokemon: Pokemon): PriceQuery => ({
  species: pokemon.name,
  level: pokemon.level,
  shiny: pokemon.shiny,
  potency: pokemon.potency,
  grade: pokemon.grade,
});

// O quanto vale "de cara", para o card do Montar time: shiny só se vende em Gemas; os outros, em Coins
// quando há vendas em Coins.
export const headlineEstimate = (sales: MarketSale[], query: PriceQuery): PriceEstimate | null => {
  if (query.shiny) return estimatePrice(sales, query, 'gems');
  return estimatePrice(sales, query, 'coins') ?? estimatePrice(sales, query, 'gems');
};

// O anúncio está barato? Abaixo da faixa do meio é barato; acima, caro.
export const listingVerdict = (price: number, estimate: PriceEstimate): ListingVerdict => {
  if (price < estimate.low) return 'cheap';
  if (price > estimate.high) return 'expensive';
  return 'fair';
};

// ---------- Formatação ----------

// Como os cards do jogo: 950K, 24M, 1,5B. O idioma decide a vírgula.
export const formatShortPrice = (value: number, locale: string): string => {
  const units: [number, string][] = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  const unit = units.find(([size]) => Math.abs(value) >= size);
  if (!unit) return Math.round(value).toLocaleString(locale);
  const scaled = value / unit[0];
  const digits = scaled >= 100 ? 0 : 1;
  return `${scaled.toLocaleString(locale, { maximumFractionDigits: digits })}${unit[1]}`;
};

const SUFFIX_SIZES: Record<string, number> = { k: 1e3, kk: 1e6, m: 1e6, kkk: 1e9, b: 1e9 };

// Preço digitado como no jogo: "24M", "1,5B", "24kk", "950k", "24.000.000" ou "300". null se não der.
export const parseShortPrice = (text: string): number | null => {
  const match = /^\s*([\d.,\s]+?)\s*(k{1,3}|m|b)?\s*$/i.exec(text);
  if (!match) return null;
  const suffix = match[2]?.toLowerCase();
  const digits = match[1].replace(/\s/g, '');
  let value: number;
  if (suffix) {
    // Com sufixo, vírgula ou ponto é a casa decimal: "1,5B" e "1.5B".
    value = Number(digits.replace(',', '.'));
  } else {
    // Sem sufixo, ponto e vírgula só separam milhar.
    value = Number(digits.replace(/[.,]/g, ''));
  }
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * (suffix ? SUFFIX_SIZES[suffix] : 1));
};

// "2026-12-20 17:56" → "20/12 17:56" (pt-BR) ou "12/20, 5:56 PM" (en-US), na hora do próprio arquivo.
export const formatSaleDate = (date: string, locale: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(date);
  if (!match) return date;
  const [, year, month, day, hour = '0', minute = '0'] = match;
  const local = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  return local.toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};

// ---------- Carregar vários arquivos ----------

export type FileProblem = { file: string; reason: 'empty' | 'header' | 'read' };

export type ImportReport = {
  added: number;
  duplicates: number;
  selfTrades: number;
  junk: number;
  invalid: number;
  unknownOutland: string[];
  problems: FileProblem[];
};

export type ReadFile = { file: string; text: string | null }; // null: o navegador não conseguiu abrir

// Junta tudo o que veio de uma vez (vários .csv) às vendas que já estavam, e conta o que aconteceu.
export const importFiles = (existing: MarketSale[], files: ReadFile[]): { sales: MarketSale[]; report: ImportReport } => {
  const report: ImportReport = { added: 0, duplicates: 0, selfTrades: 0, junk: 0, invalid: 0, unknownOutland: [], problems: [] };
  const unknown = new Set<string>();
  let sales = existing;
  files.forEach(({ file, text }) => {
    if (text === null) {
      report.problems.push({ file, reason: 'read' });
      return;
    }
    const result = parseMarketCsv(text);
    if (!result.ok) {
      report.problems.push({ file, reason: result.reason });
      return;
    }
    const merged = mergeSales(sales, result.sales);
    sales = merged.sales;
    report.added += merged.added;
    report.duplicates += merged.duplicates;
    report.selfTrades += result.selfTrades;
    report.junk += result.junk;
    report.invalid += result.invalid;
    result.unknownOutland.forEach((name) => unknown.add(name));
  });
  report.unknownOutland = [...unknown].sort();
  return { sales, report };
};
