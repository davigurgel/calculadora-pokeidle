import type { MarketSale, Pokemon, Stat } from './types';
import { ALL_STATS } from './utils';

// Diferença que ainda conta como empate: os stats variam um pouco com o arredondamento do jogo.
export const SAME_STAT_SHARE = 0.02;

export type StatDuel = {
  stat: Stat;
  yours: number;
  sold: number; // o stat do pokemon vendido levado ao nível do seu
  result: 'wins' | 'loses' | 'tie'; // do ponto de vista do seu
  gap: number; // quanto o seu tem a mais (positivo) ou a menos (negativo), em fração do vendido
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
    const gap = yours / sold - 1;
    const tie = Math.abs(yours - sold) <= Math.max(yours, sold) * SAME_STAT_SHARE;
    const result: StatDuel['result'] = tie ? 'tie' : gap > 0 ? 'wins' : 'loses';
    return [{ stat, yours, sold, result, gap }];
  });
