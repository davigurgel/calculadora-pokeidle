import { describe, expect, it } from 'vitest';
import {
  OUTLAND_SPECIES, formatSaleDate, formatShortPrice, fragmentKind, isOutlandSpecies, looksLikeUnknownOutland, parseShortPrice,
} from './market';

describe('nome do fragmento', () => {
  it('reconhece as peças de Z-Move e de AoE em qualquer idioma', () => {
    expect(fragmentKind('Fragmento de Z-Move')).toBe('zMove');
    expect(fragmentKind('Z-Move Fragment')).toBe('zMove');
    expect(fragmentKind('AoE TM Disk Piece')).toBe('aoe');
    expect(fragmentKind('TM AoE Piece')).toBe('aoe');
  });

  it('a peça sem nome de golpe é a de Z-Move', () => {
    expect(fragmentKind('TM Disk Piece')).toBe('zMove');
    expect(fragmentKind('TM Disk')).toBeNull();
  });

  it('não confunde com outros itens', () => {
    expect(fragmentKind('Fragmento de Shiny Stone')).toBeNull();
    expect(fragmentKind('Water Stone')).toBeNull();
  });
});

describe('Outland', () => {
  it('conhece as 57 variantes nomeadas', () => {
    expect(OUTLAND_SPECIES).toHaveLength(57);
    expect(new Set(OUTLAND_SPECIES).size).toBe(57);
  });

  it('reconhece pelo nome, sem ligar para maiúscula', () => {
    expect(isOutlandSpecies('Ancient Pupitar')).toBe(true);
    expect(isOutlandSpecies('milch-miltank')).toBe(true);
    expect(isOutlandSpecies('Pupitar')).toBe(false);
    expect(isOutlandSpecies('Alolan Raichu')).toBe(false);
  });

  it('só estranha nomes com o prefixo de uma variante', () => {
    expect(looksLikeUnknownOutland('Furious Pikachu')).toBe(true);
    expect(looksLikeUnknownOutland('Furious Gyarados')).toBe(false);
    expect(looksLikeUnknownOutland('Galarian Ponyta')).toBe(false);
    expect(looksLikeUnknownOutland('Psyduck')).toBe(false);
  });
});

describe('preço curto', () => {
  it('escreve como os cards do jogo', () => {
    expect(formatShortPrice(24_000_000, 'pt-BR')).toBe('24M');
    expect(formatShortPrice(1_500_000_000, 'pt-BR')).toBe('1,5B');
    expect(formatShortPrice(1_500_000_000, 'en-US')).toBe('1.5B');
    expect(formatShortPrice(950, 'pt-BR')).toBe('950');
    expect(formatShortPrice(179_000_000, 'pt-BR')).toBe('179M');
  });
});

describe('preço digitado', () => {
  it('entende o jeito do jogo de escrever', () => {
    expect(parseShortPrice('24M')).toBe(24_000_000);
    expect(parseShortPrice('1,5B')).toBe(1_500_000_000);
    expect(parseShortPrice('1.5b')).toBe(1_500_000_000);
    expect(parseShortPrice('24kk')).toBe(24_000_000);
    expect(parseShortPrice('950k')).toBe(950_000);
    expect(parseShortPrice('24.000.000')).toBe(24_000_000);
    expect(parseShortPrice(' 300 ')).toBe(300);
  });

  it('recusa o que não é preço', () => {
    expect(parseShortPrice('')).toBeNull();
    expect(parseShortPrice('abc')).toBeNull();
    expect(parseShortPrice('0')).toBeNull();
  });
});

describe('data da venda', () => {
  it('sai como o idioma escreve', () => {
    const timestamp = new Date(2026, 11, 20, 17, 56).getTime();
    expect(formatSaleDate(timestamp, 'pt-BR')).toMatch(/^20\/12,? 17:56$/);
  });
});
