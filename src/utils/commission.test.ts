import { describe, expect, it } from 'vitest';
import { commissionFor, gemPokemonCommission, gemsToUsd, sellerReceives } from './commission';

describe('comissão do Mercado', () => {
  it('em Coins tira 15%', () => {
    expect(sellerReceives(100, 'coins')).toBe(85);
    expect(commissionFor(20_000_000, 'coins')).toBe(3_000_000);
  });

  it('pokemon em Gema paga por faixa (exemplo da wiki: 10.000 → 9.110)', () => {
    expect(sellerReceives(10_000, 'gems')).toBeCloseTo(9110);
  });

  it('cada faixa só pesa no seu pedaço', () => {
    expect(gemPokemonCommission(100)).toBeCloseTo(13);
    expect(gemPokemonCommission(500)).toBeCloseTo(65);
    expect(gemPokemonCommission(5000)).toBeCloseTo(65 + 450);
    expect(gemPokemonCommission(0)).toBe(0);
  });

  it('aumentar o preço nunca diminui o que o vendedor recebe', () => {
    const prices = [400, 500, 501, 4999, 5000, 5001, 20_000];
    const received = prices.map((price) => sellerReceives(price, 'gems'));
    received.slice(1).forEach((value, index) => expect(value).toBeGreaterThan(received[index]));
  });

  it('converte Gemas em dólar pelo valor de saque', () => {
    expect(gemsToUsd(1000)).toBeCloseTo(9);
  });
});
