import type { Currency } from './types';

// Wiki (Mercado da Comunidade, A comissão): sai do vendedor; o comprador paga o preço da vitrine.
export const COINS_COMMISSION = 0.15;

// Pokemon em Gema paga por faixa, como imposto de renda: cada pedaço do preço paga a taxa da faixa dele.
export const GEM_POKEMON_BRACKETS: { upTo: number; rate: number }[] = [
  { upTo: 500, rate: 0.13 },
  { upTo: 5000, rate: 0.1 },
  { upTo: Infinity, rate: 0.075 },
];

// Wiki (Gemas): sacar paga US$ 0,009 por Gema.
export const GEM_WITHDRAW_USD = 0.009;

export const gemPokemonCommission = (price: number): number => {
  let floor = 0;
  let commission = 0;
  for (const bracket of GEM_POKEMON_BRACKETS) {
    if (price <= floor) break;
    commission += (Math.min(price, bracket.upTo) - floor) * bracket.rate;
    floor = bracket.upTo;
  }
  return commission;
};

export const commissionFor = (price: number, currency: Currency): number =>
  currency === 'coins' ? price * COINS_COMMISSION : gemPokemonCommission(price);

// Quanto cai para quem vende um pokemon por esse preço.
export const sellerReceives = (price: number, currency: Currency): number => Math.max(0, price - commissionFor(price, currency));

export const gemsToUsd = (gems: number): number => gems * GEM_WITHDRAW_USD;
