import type { Currency, FragmentKind, FragmentSale, MarketData, MarketImport, MarketSale } from './types';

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

export const speciesKey = (name: string): string => name.trim().replace(/\s+/g, ' ').toLowerCase();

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
  quantity: ['quantidade', 'quantity', 'cantidad'],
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
  const required: Column[] = ['date', 'item', 'currency', 'price'];
  return required.every((column) => found[column] >= 0) ? found : null;
};

// "Fragmento de Z-Move", "Z-Move Fragment", "AoE TM Disk Piece", "TM AoE Piece"... em qualquer idioma.
export const fragmentKind = (item: string): FragmentKind | null => {
  const name = item.toLowerCase();
  if (!/(frag|piece|peça|peca|pieza|pedazo)/.test(name)) return null;
  if (/z-?move/.test(name)) return 'zMove';
  if (/\baoe\b/.test(name)) return 'aoe';
  return null;
};

// Lê o .csv da Tabela de preços (aba Pokemon ou Fragmentos).
// Os nicks servem só para achar troca entre contas e não saem daqui.
export const parseMarketCsv = (text: string): MarketImport => {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length === 0) return { ok: false, reason: 'empty' };
  const columns = findColumns(splitLine(lines[0]));
  if (!columns) return { ok: false, reason: 'header' };

  const sales: MarketSale[] = [];
  const fragments: FragmentSale[] = [];
  const unknownOutland = new Set<string>();
  let selfTrades = 0;
  let junk = 0;
  let invalid = 0;
  let otherTypes = 0;
  const cell = (cells: string[], column: Column): string => (columns[column] >= 0 ? cells[columns[column]] ?? '' : '');

  lines.slice(1).forEach((line) => {
    const cells = splitLine(line);
    const type = cell(cells, 'type');
    const item = cell(cells, 'item');
    const kind = fragmentKind(item);
    const isPokemon = !kind && (!type || /^pok[eé]mon$/i.test(type));
    if (!isPokemon && !kind) {
      otherTypes += 1;
      return;
    }
    const currency = parseCurrency(cell(cells, 'currency'));
    const price = parseInteger(cell(cells, 'price'));
    const date = cell(cells, 'date');
    const level = parseInteger(cell(cells, 'level'));
    const species = speciesFromItem(item);
    const readable = currency && price > 0 && /^\d{4}-\d{2}-\d{2}/.test(date) && (kind || (species && level > 0));
    if (!readable) {
      invalid += 1;
      return;
    }
    if (looksLikeSameOwner(cell(cells, 'seller'), cell(cells, 'buyer'))) {
      selfTrades += 1;
      return;
    }
    if (kind) {
      const quantity = parseInteger(cell(cells, 'quantity'));
      fragments.push({ date, kind, currency, price, quantity: quantity > 0 ? quantity : 1 });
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

  return { ok: true, sales, fragments, selfTrades, junk, invalid, otherTypes, unknownOutland: [...unknownOutland].sort() };
};

// ---------- Juntar arquivos ----------

const saleKey = (sale: MarketSale): string => [
  sale.date, speciesKey(sale.species), sale.level, sale.currency, sale.price, sale.shiny ? 1 : 0,
  sale.grade, sale.ivTotal, sale.potency, sale.quality,
].join('|');

const fragmentKey = (sale: FragmentSale): string => [sale.date, sale.kind, sale.currency, sale.price, sale.quantity].join('|');

const dayNumber = (date: string): number => Math.floor(Date.parse(`${date.slice(0, 10)}T00:00:00Z`) / 86_400_000);

export type Merge<Item> = {
  items: Item[];
  added: number;
  duplicates: number;
};

// Junta vendas novas às que já estavam, sem repetir: dois arquivos baixados com filtros diferentes
// costumam trazer as mesmas vendas. Fica só o que está nos últimos 30 dias da venda mais nova.
export const mergeByKey = <Item extends { date: string }>(
  existing: Item[], incoming: Item[], keyOf: (item: Item) => string,
): Merge<Item> => {
  const seen = new Set(existing.map(keyOf));
  const merged = [...existing];
  let added = 0;
  let duplicates = 0;
  incoming.forEach((item) => {
    const key = keyOf(item);
    if (seen.has(key)) {
      duplicates += 1;
      return;
    }
    seen.add(key);
    merged.push(item);
    added += 1;
  });
  const newestDay = merged.reduce((newest, item) => Math.max(newest, dayNumber(item.date)), -Infinity);
  const recent = merged
    .filter((item) => newestDay - dayNumber(item.date) <= MARKET_WINDOW_DAYS)
    .sort((first, second) => (first.date < second.date ? 1 : first.date > second.date ? -1 : 0));
  return { items: recent, added, duplicates };
};

export const mergeSales = (existing: MarketSale[], incoming: MarketSale[]): Merge<MarketSale> =>
  mergeByKey(existing, incoming, saleKey);

export const mergeFragments = (existing: FragmentSale[], incoming: FragmentSale[]): Merge<FragmentSale> =>
  mergeByKey(existing, incoming, fragmentKey);

export type MarketOverview = {
  count: number;
  coins: number;
  gems: number;
  outland: number;
  zMoveFragments: number;
  aoeFragments: number;
  first: string;
  last: string;
};

export const marketOverview = ({ sales, fragments }: MarketData): MarketOverview | null => {
  if (sales.length === 0 && fragments.length === 0) return null;
  const dates = [...sales, ...fragments].map((sale) => sale.date).sort();
  return {
    count: sales.length,
    coins: sales.filter((sale) => sale.currency === 'coins').length,
    gems: sales.filter((sale) => sale.currency === 'gems').length,
    outland: sales.filter((sale) => isOutlandSpecies(sale.species)).length,
    zMoveFragments: fragments.filter((sale) => sale.kind === 'zMove').length,
    aoeFragments: fragments.filter((sale) => sale.kind === 'aoe').length,
    first: dates[0],
    last: dates[dates.length - 1],
  };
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
  fragments: number;
  selfTrades: number;
  junk: number;
  invalid: number;
  unknownOutland: string[];
  problems: FileProblem[];
};

export type ReadFile = { file: string; text: string | null }; // null: o navegador não conseguiu abrir

// Junta tudo o que veio de uma vez (vários .csv) ao que já estava, e conta o que aconteceu.
export const importFiles = (existing: MarketData, files: ReadFile[]): { data: MarketData; report: ImportReport } => {
  const report: ImportReport = {
    added: 0, duplicates: 0, fragments: 0, selfTrades: 0, junk: 0, invalid: 0, unknownOutland: [], problems: [],
  };
  const unknown = new Set<string>();
  let { sales, fragments } = existing;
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
    const mergedSales = mergeSales(sales, result.sales);
    const mergedFragments = mergeFragments(fragments, result.fragments);
    sales = mergedSales.items;
    fragments = mergedFragments.items;
    report.added += mergedSales.added;
    report.duplicates += mergedSales.duplicates + mergedFragments.duplicates;
    report.fragments += mergedFragments.added;
    report.selfTrades += result.selfTrades;
    report.junk += result.junk;
    report.invalid += result.invalid;
    result.unknownOutland.forEach((name) => unknown.add(name));
  });
  report.unknownOutland = [...unknown].sort();
  return { data: { sales, fragments }, report };
};
