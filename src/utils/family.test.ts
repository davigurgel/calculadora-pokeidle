import { describe, expect, it } from 'vitest';
import { evolutionChain, priceFamily } from './family';

describe('cadeia evolutiva', () => {
  it('junta as evoluções da mesma cadeia', () => {
    expect(evolutionChain('Larvitar')).toBe(evolutionChain('Tyranitar'));
    expect(evolutionChain('Pupitar')).toBe(evolutionChain('Tyranitar'));
    expect(evolutionChain('Gengar')).not.toBe(evolutionChain('Tyranitar'));
  });

  it('acha a espécie em nomes com forma', () => {
    expect(evolutionChain('Mr. Mime')).toBe(evolutionChain('Mime Jr.'));
    expect(evolutionChain('Ho-Oh')).not.toBeNull();
    expect(evolutionChain('Alolan Raichu')).toBe(evolutionChain('Pikachu'));
    expect(evolutionChain('Mega Charizard X')).toBe(evolutionChain('Charmander'));
    expect(evolutionChain('Heat Rotom')).toBe(evolutionChain('Rotom'));
    expect(evolutionChain('Nome Inventado')).toBeNull();
  });
});

describe('família de preço', () => {
  it('normal, Outland e Mega da mesma cadeia ficam em famílias diferentes', () => {
    expect(priceFamily('Larvitar')).toBe(priceFamily('Tyranitar'));
    expect(priceFamily('Ancient Pupitar')).not.toBe(priceFamily('Pupitar'));
    expect(priceFamily('Mega Tyranitar')).not.toBe(priceFamily('Tyranitar'));
    expect(priceFamily('Furious Scyther')).toBe(priceFamily('Furious Scizor'));
  });

  it('nome desconhecido é família de si mesmo', () => {
    expect(priceFamily('Nome Inventado')).toBe('species:nome inventado');
  });
});
