import { EVOLUTION_CHAINS } from './evolutionChains';
import { isOutlandSpecies, speciesKey } from './market';

const compact = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]/g, '');

// Prefixos de forma que não mudam a cadeia: "Alolan Raichu" é da cadeia do Pichu.
const FORM_PREFIXES = new Set(['alolan', 'galarian', 'hisuian', 'paldean', 'primal', 'mega']);

// Número da cadeia evolutiva pelo nome do jogo, tentando sem a forma ("Mega Charizard X", "Heat Rotom",
// "Wormadam Trash", "Ancient Pupitar"). null se o nome não casa com nenhuma espécie.
export const evolutionChain = (name: string): number | null => {
  const words = name.trim().split(/\s+/);
  const attempts = [
    words,
    FORM_PREFIXES.has(words[0]?.toLowerCase()) ? words.slice(1) : [],
    words.slice(1),
    words.slice(0, -1),
    words.slice(1, -1),
  ];
  for (const attempt of attempts) {
    const chain = attempt.length > 0 ? EVOLUTION_CHAINS[compact(attempt.join(' '))] : undefined;
    if (chain !== undefined) return chain;
  }
  return null;
};

// A família de preço: a mesma cadeia evolutiva, mas Outland e Mega à parte da forma normal, porque
// valem outra coisa (um Ancient Pupitar não diz nada do preço de um Tyranitar). Nome sem cadeia é família de si mesmo.
export const priceFamily = (name: string): string => {
  const chain = evolutionChain(name);
  if (chain === null) return `species:${speciesKey(name)}`;
  if (isOutlandSpecies(name)) return `outland:${chain}`;
  if (/^mega\s/i.test(name.trim())) return `mega:${chain}`;
  return `normal:${chain}`;
};
