import { describe, expect, it } from 'vitest';
import { isMegaDex, isOutlandDex, outlandBaseName, spriteDexNumber } from './outland';

describe('variantes de Outland', () => {
  it('reconhece a faixa #2000, e não as megas da faixa #3000', () => {
    expect(isOutlandDex(2001)).toBe(true);
    expect(isOutlandDex(2058)).toBe(true);
    expect(isOutlandDex(248)).toBe(false);
    expect(isOutlandDex(3094)).toBe(false);
    expect(isOutlandDex(3149)).toBe(false);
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

describe('Mega Evoluções (wiki: faixa #3000, 3000 + o número da espécie)', () => {
  it('reconhece a faixa #3001 em diante', () => {
    expect(isMegaDex(3094)).toBe(true);
    expect(isMegaDex(3149)).toBe(true);
    expect(isMegaDex(3000)).toBe(false);
    expect(isMegaDex(2010)).toBe(false);
    expect(isMegaDex(149)).toBe(false);
    expect(isMegaDex(null)).toBe(false);
  });

  it('usa a imagem da espécie normal, mesmo a que não tem variante de Outland', () => {
    expect(spriteDexNumber('Mega Dragonite', 3149)).toBe(149);
    expect(spriteDexNumber('Mega Gengar', 3094)).toBe(94);
    expect(spriteDexNumber('Mega Garchomp', 3445)).toBe(445);
  });
});
