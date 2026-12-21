import type { CombatStat, MarketSale, Pokemon } from './types';
import { COMBAT_STATS } from './utils';

// O que dá para comparar entre a ficha e um pokemon vendido, na ordem em que aparece na tela.
// allStats: os cinco stats de combate (e com eles o poder total) do mesmo lado, numa palavra só.
export type SaleTrait = 'level' | 'grade' | 'potency' | 'quality' | 'ivTotal' | 'refine' | 'power' | 'allStats' | CombatStat;

export type SaleComparison = {
  better: SaleTrait[]; // em que o vendido é melhor que o seu
  worse: SaleTrait[]; // em que o vendido é pior que o seu
};

// Diferença que ainda conta como empate: nota e qualidade vêm com 3 casas e mudam pouco de um nascimento
// para outro, e os stats variam um pouco com o arredondamento do jogo.
export const SAME_GRADE = 0.1;
export const SAME_QUALITY = 0.02;
export const SAME_STAT_SHARE = 0.02;

type Side = 'better' | 'worse' | null;

// "nível, potência e HP": vírgulas e o "e" do idioma antes do último.
export const joinWords = (words: string[], and: string): string =>
  (words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} ${and} ${words[words.length - 1]}`);

const byGap = (sold: number, yours: number, tolerance: number): Side => {
  if (sold - yours > tolerance) return 'better';
  if (yours - sold > tolerance) return 'worse';
  return null;
};

const byShare = (sold: number, yours: number): Side => byGap(sold, yours, Math.max(sold, yours) * SAME_STAT_SHARE);

const combatPower = (stats: Partial<Record<CombatStat, number | null>>): number | null => {
  const values = COMBAT_STATS.map((stat) => stats[stat]);
  return values.every((value): value is number => typeof value === 'number')
    ? values.reduce((sum, value) => sum + value, 0)
    : null;
};

// Como na aba Comparar: em que o pokemon vendido é melhor e em que é pior que o da ficha. Os stats são os
// valores de cada um no próprio nível, e o poder total é a soma de HP, ATK, DEF, SP.ATK e SP.DEF. O que a
// ficha ou a venda não trazem fica de fora.
export const compareSale = (pokemon: Pokemon, sale: MarketSale): SaleComparison => {
  const sides: [SaleTrait, Side][] = [
    ['level', byGap(sale.level, pokemon.level, 0)],
    ['grade', pokemon.grade !== null && sale.grade > 0 ? byGap(sale.grade, pokemon.grade, SAME_GRADE) : null],
    ['potency', pokemon.potency !== null ? byGap(sale.potency, pokemon.potency, 0) : null],
    ['quality', pokemon.quality !== null ? byGap(sale.quality, pokemon.quality, SAME_QUALITY) : null],
    ['ivTotal', pokemon.ivTotal !== null ? byGap(sale.ivTotal, pokemon.ivTotal, 0) : null],
    ['refine', pokemon.refineTotal !== null ? byGap(sale.refineTotal, pokemon.refineTotal, 0) : null],
  ];
  const soldPower = combatPower(sale.stats);
  if (soldPower !== null) sides.push(['power', byShare(soldPower, combatPower(pokemon.stats) ?? 0)]);
  COMBAT_STATS.forEach((stat) => {
    const sold = sale.stats[stat];
    if (sold !== null) sides.push([stat, byShare(sold, pokemon.stats[stat])]);
  });
  const pick = (wanted: Side): SaleTrait[] => {
    const traits = sides.filter(([, side]) => side === wanted).map(([trait]) => trait);
    const allStats = COMBAT_STATS.every((stat) => traits.includes(stat));
    return allStats
      ? [...traits.filter((trait) => trait !== 'power' && !(COMBAT_STATS as SaleTrait[]).includes(trait)), 'allStats']
      : traits;
  };
  return { better: pick('better'), worse: pick('worse') };
};
