// Faixas da Pokédex do jogo (wiki): as nove gerações vão até o #1025, as variantes de Outland ficam
// na faixa #2000 (hoje #2001 a #2058) e as Mega Evoluções na faixa #3000, em 3000 + o número da
// espécie normal (Mega Gengar é o #3094). As duas faixas ficam abertas até o fim do milhar, para
// que variantes e megas novas caiam no lugar certo.
export const OUTLAND_FIRST_DEX = 2001;
export const OUTLAND_LAST_DEX = 2999;
export const MEGA_DEX_OFFSET = 3000;
export const MEGA_LAST_DEX = 3999;

const inRange = (dexNumber: number | null, first: number, last: number): boolean =>
  dexNumber !== null && dexNumber >= first && dexNumber <= last;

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

export const isOutlandDex = (dexNumber: number | null): boolean =>
  inRange(dexNumber, OUTLAND_FIRST_DEX, OUTLAND_LAST_DEX);

export const isMegaDex = (dexNumber: number | null): boolean =>
  inRange(dexNumber, MEGA_DEX_OFFSET + 1, MEGA_LAST_DEX);

// Nome da espécie normal: tira o prefixo da variante ("Ancient", "Milch-").
export const outlandBaseName = (name: string): string => name.trim().split(/[\s-]+/).slice(1).join(' ');

// Número da Pokédex para a imagem: o da ficha ou, na variante de Outland e na Mega, o da espécie
// normal (a PokeAPI não tem a arte delas pelo número do jogo). null quando a variante não é conhecida.
export const spriteDexNumber = (name: string, dexNumber: number | null): number | null => {
  if (dexNumber !== null && isMegaDex(dexNumber)) return dexNumber - MEGA_DEX_OFFSET;
  if (!isOutlandDex(dexNumber)) return dexNumber;
  return BASE_DEX[outlandBaseName(name).toLowerCase()] ?? null;
};
