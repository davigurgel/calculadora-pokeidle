import { describe, expect, it } from 'vitest';
import { INDEX_TTL_MS, createMarketLoader } from './marketLoader';

const NOW = Date.UTC(2026, 11, 21, 12);

const COLUMNS = ['id', 'em', 'moeda', 'preco', 'level'];

const makeRepo = () => {
  let updatedAt = 100;
  const requests: string[] = [];
  const files: Record<string, unknown> = {
    'pokemon/94/2026-12-20.json': { nome: 'Gengar', colunas: COLUMNS, vendas: [[1, NOW - 86_400_000, 'orb', 300, 300]] },
    'pokemon/94/2026-12-21.json': { nome: 'Gengar', colunas: COLUMNS, vendas: [[2, NOW, 'orb', 400, 300]] },
    'itens/tm-disk-piece/2026-12-21.json': { nome: 'TM Disk Piece', colunas: [...COLUMNS, 'quantidade'], vendas: [[3, NOW, 'orb', 1000, 1, 10]] },
  };
  const fetchJson = async (url: string): Promise<unknown> => {
    requests.push(url);
    const path = url.replace('https://dados/', '').replace(/\?.*$/, '');
    if (path === 'indice.json') {
      return {
        atualizadoEm: updatedAt,
        pokemon: { 94: { nome: 'Gengar', dias: { '2026-12-20': 1, '2026-12-21': 1 } } },
        itens: { 'tm-disk-piece': { nome: 'TM Disk Piece', dias: { '2026-12-21': 1 } } },
      };
    }
    if (path in files) return files[path];
    throw new Error(`404 ${path}`);
  };
  return { fetchJson, requests, publish: () => { updatedAt += 1; } };
};

describe('carregar o mercado do repositório', () => {
  it('junta as vendas da família e as peças de TM', async () => {
    const repo = makeRepo();
    const loader = createMarketLoader(repo.fetchJson, () => NOW, 'https://dados');
    const market = await loader.loadSpecies('Gengar');
    expect(market.speciesCount).toBe(1);
    expect(market.data.sales.map((sale) => sale.price)).toEqual([300, 400]);
    expect(market.data.fragments).toEqual([{ id: 3, at: NOW, kind: 'zMove', currency: 'gems', price: 100, quantity: 10 }]);
  });

  it('não busca de novo enquanto o índice não muda', async () => {
    const repo = makeRepo();
    const loader = createMarketLoader(repo.fetchJson, () => NOW, 'https://dados');
    const first = await loader.loadSpecies('Gengar');
    const count = repo.requests.length;
    expect(await loader.loadSpecies('gengar')).toBe(first);
    expect(repo.requests).toHaveLength(count);
  });

  it('depois de uma publicação, só o arquivo de hoje volta a ser buscado', async () => {
    const repo = makeRepo();
    let clock = NOW;
    const loader = createMarketLoader(repo.fetchJson, () => clock, 'https://dados');
    await loader.loadSpecies('Gengar');
    repo.publish();
    clock += INDEX_TTL_MS;
    repo.requests.length = 0;
    await loader.loadSpecies('Gengar');
    expect(repo.requests.map((url) => url.replace(/\?.*$/, ''))).toEqual([
      'https://dados/indice.json',
      'https://dados/pokemon/94/2026-12-21.json',
      'https://dados/itens/tm-disk-piece/2026-12-21.json',
    ]);
  });

  it('um índice que falhou é pedido de novo na próxima vez', async () => {
    let fail = true;
    const repo = makeRepo();
    const loader = createMarketLoader(async (url) => {
      if (fail) throw new Error('sem rede');
      return repo.fetchJson(url);
    }, () => NOW, 'https://dados');
    await expect(loader.loadIndex()).rejects.toThrow('sem rede');
    fail = false;
    await expect(loader.loadIndex()).resolves.toMatchObject({ atualizadoEm: 100 });
  });

  it('um arquivo que falta não derruba o resto', async () => {
    const repo = makeRepo();
    const loader = createMarketLoader(async (url) => {
      if (url.includes('2026-12-20')) throw new Error('404');
      return repo.fetchJson(url);
    }, () => NOW, 'https://dados');
    const market = await loader.loadSpecies('Gengar');
    expect(market.data.sales.map((sale) => sale.price)).toEqual([400]);
  });
});
