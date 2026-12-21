import { describe, expect, it } from 'vitest';
import { isOutlandDex, outlandBaseName, spriteDexNumber } from './outland';

describe('variantes de Outland', () => {
  it('reconhece a faixa #2001 em diante', () => {
    expect(isOutlandDex(2001)).toBe(true);
    expect(isOutlandDex(2058)).toBe(true);
    expect(isOutlandDex(248)).toBe(false);
    expect(isOutlandDex(null)).toBe(false);
  });

  it('tira o prefixo da variante', () => {
    expect(outlandBaseName('Ancient Pupitar')).toBe('Pupitar');
    expect(outlandBaseName('Milch-Miltank')).toBe('Miltank');
  });

  it('usa a imagem da espécie normal', () => {
    expect(spriteDexNumber('Ancient Pupitar', 2010)).toBe(247);
    expect(spriteDexNumber('Milch-Miltank', 2040)).toBe(241);
    expect(spriteDexNumber('Trickmaster Gengar', 2055)).toBe(94);
    expect(spriteDexNumber('War Scrafty', 2058)).toBe(560);
  });

  it('fora da Outland fica o número da ficha', () => {
    expect(spriteDexNumber('Gengar', 94)).toBe(94);
    expect(spriteDexNumber('Gengar', null)).toBeNull();
  });

  it('variante desconhecida fica sem imagem', () => {
    expect(spriteDexNumber('Cosmic Snorlax', 2059)).toBeNull();
  });
});
