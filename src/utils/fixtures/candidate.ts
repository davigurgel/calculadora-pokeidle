import type { Range, Stat, TeamCandidate } from '../types';

type Stats = Record<Stat, number>;

// Candidato de teste: stats da ficha num nível só, alcance escolhido à mão.
export const makeCandidate = (name: string, range: Range, stats: Partial<Stats>, level = 100): TeamCandidate => {
  const full: Stats = { HP: 100, ATK: 100, DEF: 100, 'SP.ATK': 100, 'SP.DEF': 100, SPD: 100, ...stats };
  return {
    entry: { id: name, text: name, tag: '', level, zMove: false, aoe: false, role: null },
    pokemon: {
      level, stats: full, baseStats: full, name, dexNumber: null, types: [], shiny: false,
      potency: null, power: null, grade: null, zMove: false, aoe: false,
      quality: null, qualityRank: null, ivTotal: null, ivMax: null, ivs: null, refineTotal: null,
    },
    level,
    role: range === 0 ? 'tank' : 'carry',
    range,
    power: 1000,
    score: 1000,
    blockers: [],
  };
};
