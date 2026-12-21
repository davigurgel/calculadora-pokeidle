import { OUTLAND_FIRST_DEX } from './team';

// Número da Pokédex da espécie normal de cada variante de Outland (#2001 a #2058), pelo nome sem o
// prefixo: "Ancient Pupitar" é o Pupitar (#247), "Milch-Miltank" é o Miltank (#241). A PokeAPI não tem
// imagem das variantes, então elas usam a da espécie normal.
const BASE_DEX: Record<string, number> = {
  aerodactyl: 142, alakazam: 65, ampharos: 181, arcanine: 59, aurorus: 699, blastoise: 9, charizard: 6,
  clefable: 36, cloyster: 91, crobat: 169, dewgong: 87, donphan: 232, dragonair: 148, dragonite: 149,
  electabuzz: 125, exeggutor: 103, feraligatr: 160, gengar: 94, girafarig: 203, golem: 76, granbull: 210,
  gyarados: 130, heracross: 214, hitmonchan: 107, hitmonlee: 106, hitmontop: 237, hypno: 97, jynx: 124,
  magcargo: 219, magikarp: 129, magmar: 126, mantine: 226, meganium: 154, miltank: 241, mismagius: 429,
  nidoking: 34, nidoqueen: 31, noctowl: 164, pidgeot: 18, piloswine: 221, pinsir: 127, pupitar: 247,
  raichu: 26, rhydon: 112, sandslash: 28, scizor: 212, scrafty: 560, scyther: 123, skarmory: 227,
  steelix: 208, toxicroak: 454, typhlosion: 157, tyranitar: 248, venusaur: 3, whimsicott: 547,
  wigglytuff: 40, xatu: 178,
};

export const isOutlandDex = (dexNumber: number | null): boolean => dexNumber !== null && dexNumber >= OUTLAND_FIRST_DEX;

// Nome da espécie normal: tira o prefixo da variante ("Ancient", "Milch-").
export const outlandBaseName = (name: string): string => name.trim().split(/[\s-]+/).slice(1).join(' ');

// Número da Pokédex para a imagem: o da ficha ou, na variante de Outland, o da espécie normal.
// null quando a variante não é conhecida.
export const spriteDexNumber = (name: string, dexNumber: number | null): number | null => {
  if (!isOutlandDex(dexNumber)) return dexNumber;
  return BASE_DEX[outlandBaseName(name).toLowerCase()] ?? null;
};
