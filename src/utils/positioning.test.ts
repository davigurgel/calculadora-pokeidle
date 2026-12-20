import { describe, expect, it } from 'vitest';
import i18n from '../i18n/i18n';
import {
  BOARD_ROWS, CENTER_OUT_COLUMNS, isBoardArena, isOnBoard, planPositions, placementText,
} from './positioning';
import type { Placement } from './positioning';
import type { Range, Stat, TeamCandidate } from './types';

type Stats = Record<Stat, number>;

// Candidato de teste: stats da ficha num nível só, alcance escolhido à mão.
const candidate = (name: string, range: Range, stats: Partial<Stats>, level = 100): TeamCandidate => {
  const full: Stats = { HP: 100, ATK: 100, DEF: 100, 'SP.ATK': 100, 'SP.DEF': 100, SPD: 100, ...stats };
  return {
    entry: { id: name, text: name, tag: '', level, zMove: false, aoe: false, role: null },
    pokemon: {
      level, stats: full, baseStats: full, name, dexNumber: null, types: [], shiny: false,
      potency: null, power: null, zMove: false, aoe: false,
    },
    level,
    role: range === 0 ? 'tank' : 'carry',
    range,
    power: 1000,
    score: 1000,
    blockers: [],
  };
};

const tank = candidate('Tank', 0, { HP: 300, DEF: 300, 'SP.DEF': 300, ATK: 100 });
const glassMelee = candidate('Glass', 0, { HP: 120, DEF: 80, 'SP.DEF': 80, ATK: 400 });
const ranged = (name: string, range: Range, hp = 120) => candidate(name, range, { HP: hp, 'SP.ATK': 400 });

const find = (placements: Placement[], name: string) => placements.find((item) => item.candidate.pokemon.name === name);

describe('o tabuleiro', () => {
  it('tem 30 casas: 6, 8, 8, 4 e 4', () => {
    const sizes = BOARD_ROWS.map((row) => row.last - row.first + 1);
    expect(sizes).toEqual([6, 8, 8, 4, 4]);
    expect(sizes.reduce((total, size) => total + size, 0)).toBe(30);
  });

  it('sabe quais casas existem', () => {
    expect(isOnBoard({ row: 0, column: 0 })).toBe(false);
    expect(isOnBoard({ row: 0, column: 1 })).toBe(true);
    expect(isOnBoard({ row: 1, column: 7 })).toBe(true);
    expect(isOnBoard({ row: 3, column: 1 })).toBe(false);
    expect(isOnBoard({ row: 5, column: 3 })).toBe(false);
  });

  it('as colunas vão do centro para as pontas e cobrem todas', () => {
    expect([...CENTER_OUT_COLUMNS].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('vale no PvP e no Showdown, não na hunt nem na Guerra', () => {
    expect(isBoardArena('pvp')).toBe(true);
    expect(isBoardArena('showdown')).toBe(true);
    expect(isBoardArena('hunt')).toBe(false);
    expect(isBoardArena('guerra')).toBe(false);
  });
});

describe('posicionamento', () => {
  it('o tanque vai na frente, no centro', () => {
    const { placements } = planPositions([glassMelee, tank], 'pvp');
    expect(find(placements, 'Tank')).toMatchObject({ row: 0, column: 3, reason: 'anchor', guard: null });
  });

  it('o corpo a corpo frágil fica na diagonal atrás do tanque, fora do primeiro alvo', () => {
    const { placements } = planPositions([glassMelee, tank], 'pvp');
    const glass = find(placements, 'Glass');
    expect(glass).toMatchObject({ row: 1, reason: 'flank' });
    expect(glass?.guard?.pokemon.name).toBe('Tank');
    expect(Math.abs((glass?.column ?? 0) - 3)).toBe(1);
  });

  it('outro corpo a corpo quase tão resistente divide a frente', () => {
    const secondTank = candidate('Second', 0, { HP: 280, DEF: 290, 'SP.DEF': 290 });
    const { placements } = planPositions([tank, secondTank], 'pvp');
    expect(find(placements, 'Second')).toMatchObject({ row: 0, column: 4, reason: 'front' });
  });

  it('o atirador vai na fileira de onde o alcance chega à frente do inimigo', () => {
    const { placements } = planPositions([tank, ranged('Two', 2), ranged('Three', 3), ranged('Four', 4)], 'pvp');
    expect(find(placements, 'Two')?.row).toBe(1);
    expect(find(placements, 'Three')?.row).toBe(2);
    expect(find(placements, 'Four')?.row).toBe(3);
    expect(find(placements, 'Four')?.guard?.pokemon.name).toBe('Tank');
  });

  it('o atirador mais resistente fica no centro da fileira', () => {
    const { placements } = planPositions([ranged('Fragile', 3, 80), ranged('Sturdy', 3, 300)], 'pvp');
    expect(find(placements, 'Sturdy')?.column).toBe(3);
    expect(find(placements, 'Fragile')?.column).toBe(4);
  });

  it('a resistência vale no nível com que cada um luta: o nível alto aguenta mais', () => {
    const highLevel = candidate('High', 0, { HP: 150, DEF: 150, 'SP.DEF': 150 }, 3000);
    const lowLevel = candidate('Low', 0, { HP: 150, DEF: 150, 'SP.DEF': 150 }, 3000);
    lowLevel.level = 150;
    const { placements } = planPositions([lowLevel, highLevel], 'pvp');
    expect(find(placements, 'High')?.reason).toBe('anchor');
    expect(find(placements, 'Low')?.reason).toBe('flank');
  });

  it('cada um numa casa diferente e que existe', () => {
    const team = [tank, glassMelee, candidate('Glass2', 0, { HP: 90, DEF: 70, 'SP.DEF': 70 }), ranged('Two', 2), ranged('Four', 4)];
    const { placements } = planPositions(team, 'pvp');
    expect(placements).toHaveLength(5);
    placements.forEach((placement) => expect(isOnBoard(placement)).toBe(true));
    expect(new Set(placements.map((item) => `${item.row}-${item.column}`)).size).toBe(5);
  });

  it('sem corpo a corpo, avisa que o atirador da frente vai ser o primeiro alvo', () => {
    const plan = planPositions([ranged('Two', 2), ranged('Four', 4)], 'pvp');
    expect(plan.warnings).toEqual(['noFrontline']);
    expect(find(plan.placements, 'Two')?.guard).toBeNull();
  });

  it('time vazio não tem casa nem aviso', () => {
    expect(planPositions([], 'pvp')).toEqual({ placements: [], warnings: [] });
  });

  // O time do print: Rhyperior Nv 3.709 aguenta muito mais que Gyarados e Luxray, que batem forte.
  it('no time do print, Rhyperior segura a frente e Gyarados e Luxray vão atrás dele', () => {
    const rhyperior = candidate('Rhyperior', 0, { HP: 4600, ATK: 5300, DEF: 4900, 'SP.DEF': 2100 }, 3709);
    const gyarados = candidate('Gyarados', 0, { HP: 1200, ATK: 1500, DEF: 950, 'SP.DEF': 1200 }, 1151);
    const luxray = candidate('Luxray', 0, { HP: 800, ATK: 1100, DEF: 680, 'SP.DEF': 680 }, 861);
    const charizard = candidate('Charizard', 3, { HP: 2600, 'SP.ATK': 3600, DEF: 2600, 'SP.DEF': 2800 }, 3422);
    const gengar = candidate('Gengar', 4, { HP: 750, 'SP.ATK': 1600, DEF: 750, 'SP.DEF': 950 }, 1291);
    const { placements } = planPositions([gengar, rhyperior, charizard, luxray, gyarados], 'pvp');
    expect(find(placements, 'Rhyperior')).toMatchObject({ row: 0, reason: 'anchor' });
    expect(find(placements, 'Gyarados')).toMatchObject({ row: 1, reason: 'flank' });
    expect(find(placements, 'Luxray')).toMatchObject({ row: 1, reason: 'flank' });
    expect(find(placements, 'Charizard')?.row).toBe(2);
    expect(find(placements, 'Gengar')?.row).toBe(3);
  });
});

describe('textos', () => {
  const { placements } = planPositions([tank, glassMelee, ranged('Four', 4)], 'pvp');

  it('explica cada casa no idioma da tela', () => {
    const portuguese = i18n.getFixedT('pt-BR');
    expect(placementText(find(placements, 'Tank') as Placement, portuguese)).toMatch(/^1ª fileira, no centro/);
    expect(placementText(find(placements, 'Glass') as Placement, portuguese)).toContain('diagonal atrás do Tank');
    expect(placementText(find(placements, 'Four') as Placement, portuguese)).toContain('alcance de 4🏹');
    expect(placementText(find(placements, 'Glass') as Placement, i18n.getFixedT('en-US'))).toMatch(/^Row 2, diagonally behind Tank/);
    expect(placementText(find(placements, 'Four') as Placement, i18n.getFixedT('es-ES'))).toMatch(/^Fila 4, detrás de Tank/);
  });

  it('atirador sem ninguém na frente', () => {
    const alone = planPositions([ranged('Two', 2)], 'pvp').placements[0];
    expect(placementText(alone, i18n.getFixedT('pt-BR'))).toBe('2ª fileira: com alcance de 2🏹, chega ao inimigo de longe.');
  });
});
