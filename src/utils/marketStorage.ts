import type { Currency, FragmentSale, MarketData, MarketSale } from './types';

export const MARKET_STORAGE_KEY = 'calculadora-pokeidle:mercado';
export const MARKET_STORAGE_VERSION = 1;

type StorageReader = Pick<Storage, 'getItem'>;
type StorageWriter = Pick<Storage, 'setItem' | 'removeItem'>;

// Cada venda vira uma lista curta, sem os nomes dos campos: cabem muito mais vendas no navegador.
// Só os dados da venda; os nicks nunca chegam aqui.
type SaleRow = [string, string, number, 'c' | 'g', number, 0 | 1, number, number, number, number];

const toRow = (sale: MarketSale): SaleRow => [
  sale.date, sale.species, sale.level, sale.currency === 'coins' ? 'c' : 'g', sale.price, sale.shiny ? 1 : 0,
  sale.grade, sale.ivTotal, sale.potency, sale.quality,
];

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

const fromRow = (row: unknown): MarketSale | null => {
  if (!Array.isArray(row) || row.length !== 10) return null;
  const [date, species, level, currency, price, shiny, grade, ivTotal, potency, quality] = row as unknown[];
  if (typeof date !== 'string' || typeof species !== 'string' || (currency !== 'c' && currency !== 'g')) return null;
  if (![level, price, grade, ivTotal, potency, quality].every(isNumber)) return null;
  return {
    date,
    species,
    level: level as number,
    currency: (currency === 'c' ? 'coins' : 'gems') as Currency,
    price: price as number,
    shiny: shiny === 1,
    grade: grade as number,
    ivTotal: ivTotal as number,
    potency: potency as number,
    quality: quality as number,
  };
};

type FragmentRow = [string, 'z' | 'a', 'c' | 'g', number, number];

const toFragmentRow = (sale: FragmentSale): FragmentRow => [
  sale.date, sale.kind === 'zMove' ? 'z' : 'a', sale.currency === 'coins' ? 'c' : 'g', sale.price, sale.quantity,
];

const fromFragmentRow = (row: unknown): FragmentSale | null => {
  if (!Array.isArray(row) || row.length !== 5) return null;
  const [date, kind, currency, price, quantity] = row as unknown[];
  if (typeof date !== 'string' || (kind !== 'z' && kind !== 'a') || (currency !== 'c' && currency !== 'g')) return null;
  if (!isNumber(price) || !isNumber(quantity)) return null;
  return { date, kind: kind === 'z' ? 'zMove' : 'aoe', currency: currency === 'c' ? 'coins' : 'gems', price, quantity };
};

export const emptyMarketData = (): MarketData => ({ sales: [], fragments: [] });

const readRows = <Item>(rows: unknown, read: (row: unknown) => Item | null): Item[] =>
  (Array.isArray(rows) ? rows.map(read).filter((item): item is Item => item !== null) : []);

export const serializeMarket = ({ sales, fragments }: MarketData): string =>
  JSON.stringify({ version: MARKET_STORAGE_VERSION, sales: sales.map(toRow), fragments: fragments.map(toFragmentRow) });

// Dado corrompido ou de outra versão vira lista vazia: é só carregar o .csv de novo.
export const deserializeMarket = (raw: string | null): MarketData => {
  if (!raw) return emptyMarketData();
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null || (data as { version?: unknown }).version !== MARKET_STORAGE_VERSION) {
      return emptyMarketData();
    }
    const { sales, fragments } = data as { sales?: unknown; fragments?: unknown };
    return { sales: readRows(sales, fromRow), fragments: readRows(fragments, fromFragmentRow) };
  } catch {
    return emptyMarketData();
  }
};

export const loadMarket = (storage: StorageReader | null): MarketData => {
  if (!storage) return emptyMarketData();
  try {
    return deserializeMarket(storage.getItem(MARKET_STORAGE_KEY));
  } catch {
    return emptyMarketData();
  }
};

// Sem espaço ou em modo privado: as vendas valem até fechar a página, só não ficam salvas.
export const saveMarket = (data: MarketData, storage: StorageWriter | null): boolean => {
  if (!storage) return false;
  try {
    if (data.sales.length === 0 && data.fragments.length === 0) storage.removeItem(MARKET_STORAGE_KEY);
    else storage.setItem(MARKET_STORAGE_KEY, serializeMarket(data));
    return true;
  } catch {
    return false;
  }
};

// As vendas carregadas na aba Mercado também dão o "vale ~X" do Montar time: as duas abas
// ficam montadas ao mesmo tempo, então quem muda a lista avisa quem está ouvindo.
type Listener = () => void;

export type MarketStore = {
  get: () => MarketData;
  set: (data: MarketData) => boolean;
  subscribe: (listener: Listener) => () => void;
};

export const createMarketStore = (storage: () => (StorageReader & StorageWriter) | null): MarketStore => {
  let current: MarketData | null = null;
  const listeners = new Set<Listener>();
  return {
    get: () => {
      if (current === null) current = loadMarket(storage());
      return current;
    },
    set: (data) => {
      current = data;
      const saved = saveMarket(data, storage());
      listeners.forEach((listener) => listener());
      return saved;
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
