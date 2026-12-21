import type { Currency, MarketSale } from './types';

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

export const serializeSales = (sales: MarketSale[]): string =>
  JSON.stringify({ version: MARKET_STORAGE_VERSION, sales: sales.map(toRow) });

// Dado corrompido ou de outra versão vira lista vazia: é só carregar o .csv de novo.
export const deserializeSales = (raw: string | null): MarketSale[] => {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null || (data as { version?: unknown }).version !== MARKET_STORAGE_VERSION) return [];
    const rows = (data as { sales?: unknown }).sales;
    return Array.isArray(rows) ? rows.map(fromRow).filter((sale): sale is MarketSale => sale !== null) : [];
  } catch {
    return [];
  }
};

export const loadSales = (storage: StorageReader | null): MarketSale[] => {
  if (!storage) return [];
  try {
    return deserializeSales(storage.getItem(MARKET_STORAGE_KEY));
  } catch {
    return [];
  }
};

// Sem espaço ou em modo privado: as vendas valem até fechar a página, só não ficam salvas.
export const saveSales = (sales: MarketSale[], storage: StorageWriter | null): boolean => {
  if (!storage) return false;
  try {
    if (sales.length === 0) storage.removeItem(MARKET_STORAGE_KEY);
    else storage.setItem(MARKET_STORAGE_KEY, serializeSales(sales));
    return true;
  } catch {
    return false;
  }
};

// As vendas carregadas na aba Mercado também dão o "vale ~X" do Montar time: as duas abas
// ficam montadas ao mesmo tempo, então quem muda a lista avisa quem está ouvindo.
type Listener = () => void;

export type SalesStore = {
  get: () => MarketSale[];
  set: (sales: MarketSale[]) => boolean;
  subscribe: (listener: Listener) => () => void;
};

export const createSalesStore = (storage: () => (StorageReader & StorageWriter) | null): SalesStore => {
  let current: MarketSale[] | null = null;
  const listeners = new Set<Listener>();
  return {
    get: () => {
      if (current === null) current = loadSales(storage());
      return current;
    },
    set: (sales) => {
      current = sales;
      const saved = saveSales(sales, storage());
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
