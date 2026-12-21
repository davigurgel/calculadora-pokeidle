import { describe, expect, it } from 'vitest';
import { dayFilePaths, familyKeys, fragmentKeys, parseDayFile, parseIndex, readFragments, readSales } from './marketRepo';
import type { RepoDayFile, RepoIndex } from './marketRepo';

const SALE_COLUMNS = [
  'id', 'em', 'moeda', 'preco', 'level', 'shiny', 'nota', 'ivTotal', 'potencia', 'quality',
  'tmElemental', 'tmAoe', 'ivs', 'stats', 'refino', 'refinoTotal', 'mesmaPessoa',
];

const saleRow = (overrides: Record<string, unknown> = {}): unknown[] => {
  const values: Record<string, unknown> = {
    id: 10, em: 1_766_224_800_000, moeda: 'gold', preco: 25_000_000, level: 300, shiny: 0, nota: 4.2, ivTotal: 130,
    potencia: 2, quality: 1.2, tmElemental: null, tmAoe: 0, ivs: [31, 20, 25, 31, 22, 1], stats: [900, 400, 500, 1200, 600, 700],
    refino: [1, null, 2, 3, null], refinoTotal: 6, mesmaPessoa: 0, ...overrides,
  };
  return SALE_COLUMNS.map((column) => values[column]);
};

const speciesFile = (rows: unknown[][]): RepoDayFile => ({ nome: 'Gengar', colunas: SALE_COLUMNS, vendas: rows });

const index: RepoIndex = {
  atualizadoEm: 1,
  pokemon: {
    92: { nome: 'Gastly', dias: { '2026-12-20': 1 } },
    94: { nome: 'Gengar', dias: { '2026-12-21': 2, '2026-12-19': 1 } },
    6: { nome: 'Charizard', dias: { '2026-12-20': 3 } },
  },
  itens: {
    'aoe-tm-disk-piece': { nome: 'AoE TM Disk Piece', dias: { '2026-12-20': 1 } },
    'tm-disk-piece': { nome: 'TM Disk Piece', dias: { '2026-12-20': 1 } },
    'water-stone': { nome: 'Water Stone', dias: { '2026-12-20': 1 } },
  },
};

describe('índice do repositório', () => {
  it('guarda só os dias válidos e recusa o que não é índice', () => {
    const parsed = parseIndex({
      atualizadoEm: 5,
      pokemon: { 94: { nome: 'Gengar', dias: { '2026-12-20': 2, ontem: 3, '2026-12-21': 0 } }, ruim: { nome: 1 } },
    });
    expect(parsed).toEqual({ atualizadoEm: 5, pokemon: { 94: { nome: 'Gengar', dias: { '2026-12-20': 2 } } }, itens: {} });
    expect(parseIndex({ pokemon: {} })).toBeNull();
    expect(parseIndex('x'.repeat(3))).toBeNull();
  });

  it('lista os arquivos por dia, do mais velho ao mais novo', () => {
    expect(dayFilePaths('pokemon', '94', index.pokemon[94])).toEqual(['pokemon/94/2026-12-19.json', 'pokemon/94/2026-12-21.json']);
  });

  it('a família de preço junta a cadeia evolutiva', () => {
    expect(familyKeys(index, 'gengar').sort()).toEqual(['92', '94']);
    expect(familyKeys(index, 'Mew')).toEqual([]);
  });

  it('acha as peças de TM entre os itens', () => {
    expect(fragmentKeys(index)).toEqual([{ key: 'aoe-tm-disk-piece', kind: 'aoe' }, { key: 'tm-disk-piece', kind: 'zMove' }]);
  });
});

describe('vendas de uma espécie', () => {
  it('lê cada coluna pelo nome e troca gold e orb por Coins e Gemas', () => {
    const { sales } = readSales(speciesFile([saleRow({ tmElemental: 'Ghost', tmAoe: 1 }), saleRow({ id: 11, moeda: 'orb', preco: 300 })]));
    expect(sales).toHaveLength(2);
    expect(sales[0]).toMatchObject({
      id: 10, species: 'Gengar', currency: 'coins', price: 25_000_000, potency: 2, zMove: 'Ghost', aoe: true, refineTotal: 6,
    });
    expect(sales[0].ivs).toEqual({ HP: 31, ATK: 20, DEF: 25, 'SP.ATK': 31, 'SP.DEF': 22, SPD: 1 });
    expect(sales[0].refine).toEqual({ HP: 1, ATK: null, DEF: 2, 'SP.ATK': 3, 'SP.DEF': null });
    expect(sales[1]).toMatchObject({ currency: 'gems', price: 300, zMove: null, aoe: false });
  });

  it('deixa de fora a troca entre contas, ouro de graça e linhas quebradas', () => {
    const result = readSales(speciesFile([
      saleRow(),
      saleRow({ mesmaPessoa: 1 }),
      saleRow({ preco: 10 }),
      saleRow({ moeda: 'diamante' }),
      saleRow({ id: null }),
    ]));
    expect(result.sales).toHaveLength(1);
    expect(result.sameOwner).toBe(1);
    expect(result.junk).toBe(1);
  });

  it('aguenta colunas novas e colunas faltando', () => {
    const file = parseDayFile({ nome: 'Gengar', colunas: ['novidade', 'id', 'em', 'moeda', 'preco', 'level'], vendas: [['?', 1, 2, 'orb', 50, 100], 'lixo'] });
    expect(file?.vendas).toHaveLength(1);
    const { sales } = readSales(file as RepoDayFile);
    expect(sales[0]).toMatchObject({ price: 50, level: 100, potency: 1, shiny: false, grade: 0 });
    expect(sales[0].stats.HP).toBeNull();
  });
});

describe('vendas de peças', () => {
  it('o preço vira o de uma peça', () => {
    const file: RepoDayFile = {
      nome: 'AoE TM Disk Piece',
      colunas: ['id', 'em', 'moeda', 'preco', 'quantidade', 'mesmaPessoa'],
      vendas: [[1, 2, 'orb', 500, 5, 0], [2, 3, 'gold', 40_000_000, 4, 1]],
    };
    expect(readFragments(file, 'aoe')).toEqual([{ id: 1, at: 2, kind: 'aoe', currency: 'gems', price: 100, quantity: 5 }]);
  });
});
