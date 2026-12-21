import { describe, expect, it } from 'vitest';
import charizardText from './fixtures/charizard.txt?raw';
import { compareStats } from './saleComparison';
import type { MarketSale, Pokemon } from './types';
import { parseFicha } from './utils';

const parsed = (text: string): Pokemon => {
  const pokemon = parseFicha(text);
  if (!pokemon) throw new Error('ficha inválida');
  return pokemon;
};

// Charizard shiny Nv 3.191: HP 14.167, ATK 13.774, DEF 8.634, SP.ATK 14.493, SP.DEF 15.315, SPD 16.667.
const charizard = parsed(charizardText);

const NO_STATS = { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null };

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
  ivs: NO_STATS,
  stats: { HP: 14167, ATK: 13774, DEF: 8634, 'SP.ATK': 14493, 'SP.DEF': 15315, SPD: 16667 },
  refine: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null },
  refineTotal: 0,
  ...overrides,
});

const winners = (duels: ReturnType<typeof compareStats>) =>
  Object.fromEntries(duels.map((duel) => [duel.stat, duel.winner]));

describe('stat por stat contra o pokemon vendido', () => {
  it('igual ao seu: empate nos seis', () => {
    const duels = compareStats(charizard, sale());
    expect(duels.map((duel) => duel.stat)).toEqual(['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD']);
    expect(duels.every((duel) => duel.winner === 'tie')).toBe(true);
  });

  it('leva o vendido ao nível do seu: o Nv 80 de 30K nasceu melhor em quase tudo', () => {
    // Venda real de 21/12/2026: Charizard shiny Nv 80, P3, qualidade 1,572.
    const duels = compareStats(charizard, sale({
      level: 80, stats: { HP: 560, ATK: 554, DEF: 447, 'SP.ATK': 444, 'SP.DEF': 504, SPD: 422 },
    }));
    const hp = duels.find((duel) => duel.stat === 'HP');
    expect(hp?.sold).toBeCloseTo((560 * 3191) / 80);
    // O vendido é ~58% maior em HP: o maior sobre o menor.
    expect(hp?.gap).toBeCloseTo((560 * 3191) / 80 / 14167 - 1);
    expect(winners(duels)).toEqual({ HP: 'sold', ATK: 'sold', DEF: 'sold', 'SP.ATK': 'sold', 'SP.DEF': 'sold', SPD: 'tie' });
  });

  it('diz quem tem mais em cada stat', () => {
    const duels = compareStats(charizard, sale({
      stats: { HP: 12000, ATK: 15000, DEF: 8700, 'SP.ATK': 13000, 'SP.DEF': 16000, SPD: 16700 },
    }));
    expect(winners(duels)).toEqual({ HP: 'yours', ATK: 'sold', DEF: 'tie', 'SP.ATK': 'yours', 'SP.DEF': 'sold', SPD: 'tie' });
    expect(duels.find((duel) => duel.stat === 'HP')?.gap).toBeCloseTo(14167 / 12000 - 1);
    expect(duels.find((duel) => duel.stat === 'ATK')?.gap).toBeCloseTo(15000 / 13774 - 1);
  });

  it('stat que a venda não traz fica de fora', () => {
    expect(compareStats(charizard, sale({ stats: { ...NO_STATS, HP: 14000 } })).map((duel) => duel.stat)).toEqual(['HP']);
    expect(compareStats(charizard, sale({ stats: NO_STATS }))).toEqual([]);
  });
});
