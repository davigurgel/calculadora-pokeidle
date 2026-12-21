import { priceFamily } from './family';
import { MIN_COINS_PRICE, fragmentKind, speciesKey } from './market';
import type { CombatStat, Currency, FragmentKind, FragmentSale, MarketSale, SaleStats, Stat } from './types';

// Repositório de dados do coletor (github.com/davigurgel/pokeidle-mercado-dados): o formato está no README de lá.
// Um arquivo por espécie (ou item) por dia, com colunas compactas, e um indice.json com o que existe.
export const DATA_URL = 'https://raw.githubusercontent.com/davigurgel/pokeidle-mercado-dados/main';
export const INDEX_FILE = 'indice.json';

export type RepoEntry = { nome: string; dias: Record<string, number> };

export type RepoIndex = {
  atualizadoEm: number;
  pokemon: Record<string, RepoEntry>;
  itens: Record<string, RepoEntry>;
};

export type RepoGroup = 'pokemon' | 'itens';

export type RepoDayFile = {
  nome: string;
  colunas: string[];
  vendas: unknown[][];
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const readEntries = (value: unknown): Record<string, RepoEntry> => {
  if (!isObject(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([key, entry]) => {
    if (!isObject(entry) || typeof entry.nome !== 'string' || !isObject(entry.dias)) return [];
    const days = Object.fromEntries(Object.entries(entry.dias)
      .filter(([day, count]) => DAY_PATTERN.test(day) && typeof count === 'number' && count > 0));
    return [[key, { nome: entry.nome, dias: days as Record<string, number> }]];
  }));
};

// O índice como veio do repositório; null se não for um índice.
export const parseIndex = (value: unknown): RepoIndex | null => {
  if (!isObject(value) || typeof value.atualizadoEm !== 'number') return null;
  return { atualizadoEm: value.atualizadoEm, pokemon: readEntries(value.pokemon), itens: readEntries(value.itens) };
};

export const parseDayFile = (value: unknown): RepoDayFile | null => {
  if (!isObject(value) || typeof value.nome !== 'string' || !Array.isArray(value.colunas) || !Array.isArray(value.vendas)) return null;
  return {
    nome: value.nome,
    colunas: value.colunas.filter((column): column is string => typeof column === 'string'),
    vendas: value.vendas.filter((row): row is unknown[] => Array.isArray(row)),
  };
};

// Os arquivos de uma espécie ou de um item, um por dia que teve venda.
export const dayFilePaths = (group: RepoGroup, key: string, entry: RepoEntry): string[] =>
  Object.keys(entry.dias).sort().map((day) => `${group}/${key}/${day}.json`);

// As espécies do índice que contam para o preço de um pokemon: ela mesma e a família de preço dela
// (mesma cadeia evolutiva, com Outland e Mega à parte).
export const familyKeys = (index: RepoIndex, species: string): string[] => {
  const key = speciesKey(species);
  const family = priceFamily(species);
  return Object.entries(index.pokemon)
    .filter(([, entry]) => speciesKey(entry.nome) === key || priceFamily(entry.nome) === family)
    .map(([id]) => id);
};

// Os itens do índice que são peças de Z-Move ou de AoE.
export const fragmentKeys = (index: RepoIndex): { key: string; kind: FragmentKind }[] =>
  Object.entries(index.itens).flatMap(([key, entry]) => {
    const kind = fragmentKind(entry.nome);
    return kind ? [{ key, kind }] : [];
  });

// O jogo chama as moedas de gold e orb; a calculadora, de Coins e Gemas.
const CURRENCIES: Record<string, Currency> = { gold: 'coins', orb: 'gems' };

const STAT_ORDER: Stat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'];
const REFINE_ORDER: CombatStat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF'];

const numberOr = (value: unknown, fallback: number): number => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);
const numberOrNull = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);

const statsFrom = <Key extends string>(value: unknown, order: Key[]): Record<Key, number | null> => {
  const list = Array.isArray(value) ? value : [];
  return Object.fromEntries(order.map((stat, position) => [stat, numberOrNull(list[position])])) as Record<Key, number | null>;
};

// Lê cada venda pelo nome da coluna, para o arquivo poder ganhar colunas novas sem quebrar o site.
const columnReader = (file: RepoDayFile) => {
  const positions = new Map(file.colunas.map((column, position) => [column, position]));
  return (row: unknown[], column: string): unknown => {
    const position = positions.get(column);
    return position === undefined ? undefined : row[position];
  };
};

export type ReadSales = {
  sales: MarketSale[];
  sameOwner: number; // vendedor e comprador pareciam a mesma pessoa: fora da conta
  junk: number; // Coins por quase nada: ouro passado de uma conta para outra
};

// As vendas de um arquivo de espécie, já sem as que não dizem nada sobre o preço.
export const readSales = (file: RepoDayFile): ReadSales => {
  const cell = columnReader(file);
  const result: ReadSales = { sales: [], sameOwner: 0, junk: 0 };
  file.vendas.forEach((row) => {
    const currency = CURRENCIES[String(cell(row, 'moeda'))];
    const price = numberOr(cell(row, 'preco'), 0);
    const id = numberOrNull(cell(row, 'id'));
    const at = numberOrNull(cell(row, 'em'));
    const level = numberOr(cell(row, 'level'), 0);
    if (!currency || price <= 0 || id === null || at === null || level <= 0) return;
    if (cell(row, 'mesmaPessoa') === 1) {
      result.sameOwner += 1;
      return;
    }
    if (currency === 'coins' && price < MIN_COINS_PRICE) {
      result.junk += 1;
      return;
    }
    const potency = numberOr(cell(row, 'potencia'), 1);
    const element = cell(row, 'tmElemental');
    result.sales.push({
      id,
      at,
      species: file.nome,
      level,
      currency,
      price,
      shiny: cell(row, 'shiny') === 1,
      grade: numberOr(cell(row, 'nota'), 0),
      ivTotal: numberOr(cell(row, 'ivTotal'), 0),
      potency: potency >= 1 && potency <= 5 ? potency : 1,
      quality: numberOr(cell(row, 'quality'), 0),
      zMove: typeof element === 'string' && element ? element : null,
      aoe: cell(row, 'tmAoe') === 1,
      ivs: statsFrom(cell(row, 'ivs'), STAT_ORDER) as SaleStats,
      stats: statsFrom(cell(row, 'stats'), STAT_ORDER) as SaleStats,
      refine: statsFrom(cell(row, 'refino'), REFINE_ORDER),
      refineTotal: numberOr(cell(row, 'refinoTotal'), 0),
    });
  });
  return result;
};

// As vendas de um arquivo de peças: o preço vira o de uma peça.
export const readFragments = (file: RepoDayFile, kind: FragmentKind): FragmentSale[] => {
  const cell = columnReader(file);
  return file.vendas.flatMap((row) => {
    const currency = CURRENCIES[String(cell(row, 'moeda'))];
    const total = numberOr(cell(row, 'preco'), 0);
    const quantity = Math.max(1, numberOr(cell(row, 'quantidade'), 1));
    const id = numberOrNull(cell(row, 'id'));
    const at = numberOrNull(cell(row, 'em'));
    if (!currency || total <= 0 || id === null || at === null || cell(row, 'mesmaPessoa') === 1) return [];
    return [{ id, at, kind, currency, price: total / quantity, quantity }];
  });
};
