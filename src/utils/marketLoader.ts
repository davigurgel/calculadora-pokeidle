import {
  DATA_URL, INDEX_FILE, dayFilePaths, familyKeys, fragmentKeys, parseDayFile, parseIndex, readFragments, readSales,
} from './marketRepo';
import type { RepoDayFile, RepoIndex } from './marketRepo';
import type { MarketData } from './types';

// O coletor publica a cada 30 minutos, e o GitHub guarda cópia por 5: rever o índice a cada 5 minutos basta.
export const INDEX_TTL_MS = 5 * 60_000;

export type FetchJson = (url: string) => Promise<unknown>;

export type SpeciesMarket = {
  data: MarketData;
  index: RepoIndex;
  speciesCount: number; // quantas espécies da família têm venda no repositório
  sameOwner: number;
  junk: number;
};

const today = (now: number) => new Date(now).toISOString().slice(0, 10);

// Busca o índice e os arquivos de uma família no repositório de dados, com cache:
// os dias que já fecharam não mudam, e só o arquivo de hoje é buscado de novo quando o índice muda.
export const createMarketLoader = (fetchJson: FetchJson, now: () => number = Date.now, baseUrl = DATA_URL) => {
  let indexCache: { promise: Promise<RepoIndex>; at: number } | null = null;
  const files = new Map<string, Promise<RepoDayFile | null>>();
  const families = new Map<string, Promise<SpeciesMarket>>();

  const loadIndex = (): Promise<RepoIndex> => {
    if (indexCache && now() - indexCache.at < INDEX_TTL_MS) return indexCache.promise;
    const promise = fetchJson(`${baseUrl}/${INDEX_FILE}?t=${Math.floor(now() / INDEX_TTL_MS)}`).then((value) => {
      const index = parseIndex(value);
      if (!index) throw new Error('índice do mercado ilegível');
      return index;
    });
    indexCache = { promise, at: now() };
    // Se falhar, a próxima chamada tenta de novo em vez de guardar o erro.
    promise.catch(() => {
      if (indexCache?.promise === promise) indexCache = null;
    });
    return promise;
  };

  // O arquivo de hoje muda a cada publicação: a chave do cache leva a hora do índice.
  const loadFile = (path: string, index: RepoIndex): Promise<RepoDayFile | null> => {
    const isToday = path.endsWith(`/${today(now())}.json`);
    const cacheKey = isToday ? `${path}@${index.atualizadoEm}` : path;
    const cached = files.get(cacheKey);
    if (cached) return cached;
    const url = isToday ? `${baseUrl}/${path}?t=${index.atualizadoEm}` : `${baseUrl}/${path}`;
    const promise = fetchJson(url).then(parseDayFile).catch(() => null);
    files.set(cacheKey, promise);
    return promise;
  };

  const buildFamily = async (index: RepoIndex, species: string): Promise<SpeciesMarket> => {
    const speciesIds = familyKeys(index, species);
    const fragmentItems = fragmentKeys(index);
    const [speciesFiles, fragmentFiles] = await Promise.all([
      Promise.all(speciesIds.flatMap((id) => dayFilePaths('pokemon', id, index.pokemon[id]).map((path) => loadFile(path, index)))),
      Promise.all(fragmentItems.flatMap(({ key, kind }) => dayFilePaths('itens', key, index.itens[key])
        .map((path) => loadFile(path, index).then((file) => (file ? readFragments(file, kind) : []))))),
    ]);
    const result: SpeciesMarket = { data: { sales: [], fragments: fragmentFiles.flat() }, index, speciesCount: speciesIds.length, sameOwner: 0, junk: 0 };
    speciesFiles.forEach((file) => {
      if (!file) return;
      const read = readSales(file);
      result.data.sales.push(...read.sales);
      result.sameOwner += read.sameOwner;
      result.junk += read.junk;
    });
    return result;
  };

  // As vendas da família de uma espécie e as dos fragmentos de TM. O mesmo objeto volta enquanto o
  // índice não muda, e assim a conta do preço (que guarda o mercado montado por lista) não é refeita.
  const loadSpecies = async (species: string): Promise<SpeciesMarket> => {
    const index = await loadIndex();
    const cacheKey = `${species.trim().toLowerCase()}@${index.atualizadoEm}`;
    const cached = families.get(cacheKey);
    if (cached) return cached;
    const promise = buildFamily(index, species);
    families.set(cacheKey, promise);
    promise.catch(() => families.delete(cacheKey));
    return promise;
  };

  return { loadIndex, loadSpecies };
};

export type MarketLoader = ReturnType<typeof createMarketLoader>;

export const browserFetchJson: FetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} em ${url}`);
  return response.json();
};
