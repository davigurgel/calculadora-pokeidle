// Wiki (Tipos: forças e fraquezas): a tabela de tipos do jogo. Os nomes são os da ficha ("GHOST / POISON").
export const POKEMON_TYPES = [
  'NORMAL', 'FIRE', 'WATER', 'GRASS', 'ELECTRIC', 'ICE', 'FIGHTING', 'POISON', 'GROUND',
  'FLYING', 'PSYCHIC', 'BUG', 'ROCK', 'GHOST', 'DRAGON', 'DARK', 'STEEL', 'FAIRY',
] as const;

// O texto é um dos 18 tipos, como a ficha escreve ("ROCK")?
export const isPokemonType = (value: string): value is PokemonType => (POKEMON_TYPES as readonly string[]).includes(value);

export type PokemonType = (typeof POKEMON_TYPES)[number];

// Linha = tipo do golpe; cada par é o tipo do defensor e o multiplicador. O que não está aqui é neutro (×1).
const CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  NORMAL: { ROCK: 0.5, GHOST: 0, STEEL: 0.5 },
  FIRE: { FIRE: 0.5, WATER: 0.5, GRASS: 2, ICE: 2, BUG: 2, ROCK: 0.5, DRAGON: 0.5, STEEL: 2 },
  WATER: { FIRE: 2, WATER: 0.5, GRASS: 0.5, GROUND: 2, ROCK: 2, DRAGON: 0.5 },
  GRASS: { FIRE: 0.5, WATER: 2, GRASS: 0.5, POISON: 0.5, GROUND: 2, FLYING: 0.5, BUG: 0.5, ROCK: 2, DRAGON: 0.5, STEEL: 0.5 },
  ELECTRIC: { WATER: 2, GRASS: 0.5, ELECTRIC: 0.5, GROUND: 0, FLYING: 2, DRAGON: 0.5 },
  ICE: { FIRE: 0.5, WATER: 0.5, GRASS: 2, ICE: 0.5, GROUND: 2, FLYING: 2, DRAGON: 2, STEEL: 0.5 },
  FIGHTING: {
    NORMAL: 2, ICE: 2, POISON: 0.5, FLYING: 0.5, PSYCHIC: 0.5, BUG: 0.5, ROCK: 2, GHOST: 0, DARK: 2, STEEL: 2, FAIRY: 0.5,
  },
  POISON: { GRASS: 2, POISON: 0.5, GROUND: 0.5, ROCK: 0.5, GHOST: 0.5, STEEL: 0, FAIRY: 2 },
  GROUND: { FIRE: 2, GRASS: 0.5, ELECTRIC: 2, POISON: 2, FLYING: 0, BUG: 0.5, ROCK: 2, STEEL: 2 },
  FLYING: { GRASS: 2, ELECTRIC: 0.5, FIGHTING: 2, BUG: 2, ROCK: 0.5, STEEL: 0.5 },
  PSYCHIC: { FIGHTING: 2, POISON: 2, PSYCHIC: 0.5, DARK: 0, STEEL: 0.5 },
  BUG: { FIRE: 0.5, GRASS: 2, FIGHTING: 0.5, POISON: 0.5, FLYING: 0.5, PSYCHIC: 2, GHOST: 0.5, DARK: 2, STEEL: 0.5, FAIRY: 0.5 },
  ROCK: { FIRE: 2, ICE: 2, FIGHTING: 0.5, GROUND: 0.5, FLYING: 2, BUG: 2, STEEL: 0.5 },
  GHOST: { NORMAL: 0, PSYCHIC: 2, GHOST: 2, DARK: 0.5 },
  DRAGON: { DRAGON: 2, STEEL: 0.5, FAIRY: 0 },
  DARK: { FIGHTING: 0.5, PSYCHIC: 2, GHOST: 2, DARK: 0.5, FAIRY: 0.5 },
  STEEL: { FIRE: 0.5, WATER: 0.5, ELECTRIC: 0.5, ICE: 2, ROCK: 2, STEEL: 0.5, FAIRY: 2 },
  FAIRY: { FIRE: 0.5, FIGHTING: 2, POISON: 0.5, DRAGON: 2, DARK: 2, STEEL: 0.5 },
};

// O multiplicador de um golpe de um tipo contra um defensor de um tipo.
export const effectiveness = (attack: PokemonType, defense: PokemonType): number => CHART[attack][defense] ?? 1;

// "GHOST", "Ghost" ou " ghost " viram GHOST; o que não é tipo vira null.
export const toPokemonType = (text: string): PokemonType | null => {
  const name = text.trim().toUpperCase();
  return POKEMON_TYPES.find((type) => type === name) ?? null;
};

// Os tipos da ficha que o site conhece, sem repetir.
export const pokemonTypes = (texts: string[]): PokemonType[] =>
  [...new Set(texts.map(toPokemonType).filter((type): type is PokemonType => type !== null))];

// Wiki: a efetividade é multiplicativa nos dois tipos do defensor (Água contra Rocha/Terra = ×4).
export const defensiveMultiplier = (attack: PokemonType, defenders: PokemonType[]): number =>
  defenders.reduce((product, defense) => product * effectiveness(attack, defense), 1);

// Wiki (Na hunt a vantagem é 1.5× mais forte): imune e neutro não mudam.
const HUNT_MULTIPLIERS: Record<string, number> = { 0.25: 1 / 6, 0.5: 1 / 3, 2: 2.5, 4: 5.5 };

export const huntMultiplier = (multiplier: number): number => HUNT_MULTIPLIERS[multiplier] ?? multiplier;

export type TypeMultiplier = { type: PokemonType; multiplier: number };

export type TypeMatchups = {
  weakTo: TypeMultiplier[]; // golpes que batem mais nele (×2 e ×4)
  resists: TypeMultiplier[]; // golpes que batem menos (×0,5 e ×0,25)
  immuneTo: PokemonType[]; // golpes que não pegam (×0)
  strongAgainst: TypeMultiplier[]; // tipos que os golpes dos tipos dele acertam com ×2
  weakAgainst: TypeMultiplier[]; // tipos em que os golpes dos tipos dele pegam ×0,5 ou nada
};

const byMultiplier = (descending: boolean) => (first: TypeMultiplier, second: TypeMultiplier): number =>
  (descending ? second.multiplier - first.multiplier : first.multiplier - second.multiplier)
  || POKEMON_TYPES.indexOf(first.type) - POKEMON_TYPES.indexOf(second.type);

// Forças e fraquezas de um pokemon pelos tipos dele. No ataque, conta o melhor dos tipos dele contra
// cada tipo do outro lado (um golpe de cada tipo), como o Hunt Analyser do jogo.
export const typeMatchups = (types: PokemonType[]): TypeMatchups => {
  const defense = POKEMON_TYPES.map((type) => ({ type, multiplier: defensiveMultiplier(type, types) }));
  const attack = POKEMON_TYPES.map((type) => ({
    type,
    multiplier: types.length > 0 ? Math.max(...types.map((own) => effectiveness(own, type))) : 1,
  }));
  return {
    weakTo: defense.filter((item) => item.multiplier > 1).sort(byMultiplier(true)),
    resists: defense.filter((item) => item.multiplier > 0 && item.multiplier < 1).sort(byMultiplier(false)),
    immuneTo: defense.filter((item) => item.multiplier === 0).map((item) => item.type),
    strongAgainst: attack.filter((item) => item.multiplier > 1).sort(byMultiplier(true)),
    weakAgainst: attack.filter((item) => item.multiplier < 1).sort(byMultiplier(false)),
  };
};

// "×2", "×0,5", "×0,25": o multiplicador com a vírgula do idioma.
export const formatMultiplier = (multiplier: number, locale: string): string =>
  `×${multiplier.toLocaleString(locale, { maximumFractionDigits: 2 })}`;

// Nome da variável de cor do tipo, definida em cada tema (styles/themes/).
export const typeColorVariable = (type: PokemonType): string => `--type-${type.toLowerCase()}`;
