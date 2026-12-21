import { describe, expect, it } from 'vitest';
import charizardText from './fixtures/charizard.txt?raw';
import megaDragoniteText from './fixtures/mega-dragonite.txt?raw';
import { compareSale, joinWords } from './saleComparison';
import type { MarketSale, Pokemon } from './types';
import { parseFicha } from './utils';

const parsed = (text: string): Pokemon => {
  const pokemon = parseFicha(text);
  if (!pokemon) throw new Error('ficha inválida');
  return pokemon;
};

// Charizard shiny Nv 3.191, nota 5,952, P1, qualidade 1,093, IV 135, sem a coluna Refino.
// Stats: HP 14.167, ATK 13.774, DEF 8.634, SP.ATK 14.493, SP.DEF 15.315 (poder total 66.383).
const charizard = parsed(charizardText);

const sale = (overrides: Partial<MarketSale> = {}): MarketSale => ({
  id: 1,
  at: 0,
  species: 'Charizard',
  level: 3191,
  currency: 'gems',
  price: 6000,
  shiny: true,
  grade: 5.952,
  ivTotal: 135,
  potency: 1,
  quality: 1.093,
  zMove: null,
  aoe: false,
  ivs: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null },
  stats: { HP: 14167, ATK: 13774, DEF: 8634, 'SP.ATK': 14493, 'SP.DEF': 15315, SPD: 16667 },
  refine: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null },
  refineTotal: 0,
  ...overrides,
});

describe('lista de nomes', () => {
  it('junta com vírgulas e o "e" do idioma antes do último', () => {
    expect(joinWords([], 'e')).toBe('');
    expect(joinWords(['nível'], 'e')).toBe('nível');
    expect(joinWords(['nível', 'HP'], 'e')).toBe('nível e HP');
    expect(joinWords(['level', 'potency', 'HP'], 'and')).toBe('level, potency and HP');
  });
});

describe('comparação com o pokemon vendido', () => {
  it('igual ao seu: nada melhor nem pior', () => {
    expect(compareSale(charizard, sale())).toEqual({ better: [], worse: [] });
  });

  it('diz em que o vendido é melhor e em que é pior, na ordem da tela', () => {
    const stronger = sale({
      level: 3446, grade: 5.908, potency: 2, quality: 1.2, ivTotal: 126,
      stats: { HP: 16000, ATK: 13800, DEF: 7000, 'SP.ATK': 17000, 'SP.DEF': 15100, SPD: 17000 },
    });
    expect(compareSale(charizard, stronger)).toEqual({
      better: ['level', 'potency', 'quality', 'power', 'HP', 'SP.ATK'],
      worse: ['ivTotal', 'DEF'],
    });
  });

  it('nota e qualidade só contam quando a diferença passa da margem', () => {
    expect(compareSale(charizard, sale({ grade: 6.0, quality: 1.1 })).better).toEqual([]);
    expect(compareSale(charizard, sale({ grade: 6.1, quality: 1.12 })).better).toEqual(['grade', 'quality']);
    expect(compareSale(charizard, sale({ grade: 5.8, quality: 1.07 })).worse).toEqual(['grade', 'quality']);
  });

  it('os cinco stats do mesmo lado viram "todos os stats"', () => {
    const lowLevel = sale({
      level: 80, grade: 7.113, potency: 3, quality: 1.572, ivTotal: 111,
      stats: { HP: 560, ATK: 554, DEF: 447, 'SP.ATK': 444, 'SP.DEF': 504, SPD: 422 },
    });
    expect(compareSale(charizard, lowLevel)).toEqual({
      better: ['grade', 'potency', 'quality'],
      worse: ['level', 'ivTotal', 'allStats'],
    });
  });

  it('stat que a venda não traz fica de fora', () => {
    const withoutStats = sale({ stats: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null }, level: 80 });
    expect(compareSale(charizard, withoutStats)).toEqual({ better: [], worse: ['level'] });
  });

  it('refino só entra quando a ficha traz a coluna Refino', () => {
    expect(compareSale(charizard, sale({ refineTotal: 5 })).better).toEqual([]);
    const megaDragonite = parsed(megaDragoniteText);
    const comparison = compareSale(megaDragonite, sale({
      species: 'Mega Dragonite', level: 4129, grade: 5.929, quality: 0.979, ivTotal: 137, refineTotal: 11,
      stats: { HP: 12868, ATK: 19242, DEF: 21191, 'SP.ATK': 25575, 'SP.DEF': 21556, SPD: 18452 },
    }));
    expect(comparison).toEqual({ better: ['refine'], worse: [] });
  });
});
