import { describe, expect, it } from 'vitest';
import {
  POKEMON_TYPES, defensiveMultiplier, isPokemonType, effectiveness, formatMultiplier, huntMultiplier, pokemonTypes, toPokemonType, typeColorVariable,
  typeMatchups,
} from './typeChart';

describe('tabela de tipos', () => {
  it('tem os 18 tipos', () => {
    expect(POKEMON_TYPES).toHaveLength(18);
  });

  it('segue a wiki nos exemplos', () => {
    expect(effectiveness('FIRE', 'GRASS')).toBe(2);
    expect(effectiveness('FIRE', 'WATER')).toBe(0.5);
    expect(effectiveness('NORMAL', 'GHOST')).toBe(0);
    expect(effectiveness('GROUND', 'FLYING')).toBe(0);
    expect(effectiveness('NORMAL', 'FIRE')).toBe(1);
  });

  it('multiplica nos dois tipos do defensor (Água contra Rocha/Terra = ×4)', () => {
    expect(defensiveMultiplier('WATER', ['ROCK', 'GROUND'])).toBe(4);
    expect(defensiveMultiplier('ELECTRIC', ['WATER', 'GROUND'])).toBe(0);
  });

  it('amplifica a vantagem na hunt, sem mexer em imune e neutro', () => {
    expect(huntMultiplier(2)).toBe(2.5);
    expect(huntMultiplier(4)).toBe(5.5);
    expect(huntMultiplier(0.5)).toBeCloseTo(0.333, 3);
    expect(huntMultiplier(0.25)).toBeCloseTo(0.167, 3);
    expect(huntMultiplier(0)).toBe(0);
    expect(huntMultiplier(1)).toBe(1);
  });
});

describe('tipos da ficha', () => {
  it('lê o nome em qualquer caixa e ignora o que não é tipo', () => {
    expect(toPokemonType(' ghost ')).toBe('GHOST');
    expect(toPokemonType('Fantasma')).toBeNull();
    expect(pokemonTypes(['GHOST', 'POISON', 'GHOST', '???'])).toEqual(['GHOST', 'POISON']);
  });
});

describe('forças e fraquezas', () => {
  it('Gengar (GHOST / POISON)', () => {
    const matchups = typeMatchups(['GHOST', 'POISON']);
    expect(matchups.weakTo).toEqual([
      { type: 'GROUND', multiplier: 2 }, { type: 'PSYCHIC', multiplier: 2 },
      { type: 'GHOST', multiplier: 2 }, { type: 'DARK', multiplier: 2 },
    ]);
    expect(matchups.immuneTo).toEqual(['NORMAL', 'FIGHTING']);
    expect(matchups.resists).toEqual([
      { type: 'POISON', multiplier: 0.25 }, { type: 'BUG', multiplier: 0.25 },
      { type: 'GRASS', multiplier: 0.5 }, { type: 'FAIRY', multiplier: 0.5 },
    ]);
  });

  it('×4 vem antes de ×2', () => {
    expect(typeMatchups(['ROCK', 'GROUND']).weakTo.slice(0, 2)).toEqual([
      { type: 'WATER', multiplier: 4 }, { type: 'GRASS', multiplier: 4 },
    ]);
  });

  it('no ataque, vale o melhor dos tipos dele contra cada tipo', () => {
    const matchups = typeMatchups(['GHOST', 'POISON']);
    expect(matchups.strongAgainst.map((item) => item.type)).toEqual(['GRASS', 'PSYCHIC', 'GHOST', 'FAIRY']);
    // Sempre um dos dois pega pelo menos neutro: NORMAL (GHOST ×0, POISON ×1), STEEL (POISON ×0, GHOST ×1),
    // DARK (GHOST ×0,5, POISON ×1).
    expect(matchups.weakAgainst).toEqual([]);
  });

  it('um tipo só mostra os imunes ao golpe dele como fraqueza no ataque', () => {
    expect(typeMatchups(['NORMAL']).weakAgainst).toEqual([
      { type: 'GHOST', multiplier: 0 }, { type: 'ROCK', multiplier: 0.5 }, { type: 'STEEL', multiplier: 0.5 },
    ]);
  });

  it('sem tipo conhecido, não há nada a mostrar no ataque', () => {
    const matchups = typeMatchups([]);
    expect(matchups.strongAgainst).toEqual([]);
    expect(matchups.weakAgainst).toEqual([]);
  });
});

describe('formatação', () => {
  it('escreve o multiplicador com a vírgula do idioma', () => {
    expect(formatMultiplier(2, 'pt-BR')).toBe('×2');
    expect(formatMultiplier(0.25, 'pt-BR')).toBe('×0,25');
    expect(formatMultiplier(0.5, 'en-US')).toBe('×0.5');
    expect(formatMultiplier(0, 'es-ES')).toBe('×0');
  });

  it('dá o nome da variável de cor do tipo', () => {
    expect(typeColorVariable('FAIRY')).toBe('--type-fairy');
  });
});

describe('isPokemonType', () => {
  it('aceita só os 18 tipos, como a ficha escreve', () => {
    expect(isPokemonType('ROCK')).toBe(true);
    expect(isPokemonType('rock')).toBe(false);
    expect(isPokemonType('SOUND')).toBe(false);
  });
});
