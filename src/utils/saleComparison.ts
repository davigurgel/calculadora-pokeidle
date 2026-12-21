import type { MarketSale, Pokemon, Stat } from './types';
import { ALL_STATS } from './utils';

// Diferença que ainda conta como empate: os stats variam um pouco com o arredondamento do jogo.
export const SAME_STAT_SHARE = 0.02;

export type StatDuel = {
  stat: Stat;
  yours: number;
  sold: number; // o stat do pokemon vendido levado ao nível do seu
  winner: 'yours' | 'sold' | 'tie'; // quem tem mais nesse stat
  gap: number; // quanto o maior tem a mais que o menor, em fração do menor (0,32 = 32% maior)
};

// Stat por stat, como na aba Comparar: o seu contra o pokemon vendido. O stat é proporcional ao nível
// (wiki: stat = (base + refino + 2 × IV) × nível ÷ 100 × …), então o do vendido é levado ao nível do seu e a
// comparação mostra quem nasceu melhor em cada stat (IV, qualidade, potência e refino). Stat que a venda
// não traz fica de fora.
export const compareStats = (pokemon: Pokemon, sale: MarketSale): StatDuel[] =>
  ALL_STATS.flatMap((stat) => {
    const soldStat = sale.stats[stat];
    if (soldStat === null || soldStat <= 0 || sale.level <= 0) return [];
    const yours = pokemon.stats[stat];
    const sold = (soldStat * pokemon.level) / sale.level;
    const gap = Math.max(yours, sold) / Math.min(yours, sold) - 1;
    const tie = Math.abs(yours - sold) <= Math.max(yours, sold) * SAME_STAT_SHARE;
    const winner: StatDuel['winner'] = tie ? 'tie' : yours > sold ? 'yours' : 'sold';
    return [{ stat, yours, sold, winner, gap }];
  });
