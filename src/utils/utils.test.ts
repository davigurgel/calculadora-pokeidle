import { describe, expect, it } from 'vitest';
import {
  COMBAT_STATS, MAX_CARDS, buildRows, buildVerdict, cardStatus, compare, emptyCard,
  formatNumber, formatPercent, formatSigned, parseCard, parseFicha, pvpLevel, realLevelFromPvp, topByStat,
} from './utils';
import type { Card, Stat } from './types';

type FichaOptions = {
  name?: string;
  level?: string;
  shiny?: boolean;
  stats?: Partial<Record<Stat, number>>;
};

const ficha = ({ name = 'Pikachu', level = '1.000', shiny = false, stats = {} }: FichaOptions = {}): string => {
  const allStats = { HP: 1000, ATK: 2000, DEF: 1500, 'SP.ATK': 1200, 'SP.DEF': 1300, SPD: 900, ...stats };
  return [
    `Espécie: ${name} (Elétrico)`,
    `Nível: ${level}`,
    `Shiny: ${shiny ? 'sim' : 'não'}`,
    '| Stat | Base | IV | Total |',
    ...Object.entries(allStats).map(([stat, value]) => `| ${stat} | 10 | 31 | ${value.toLocaleString('pt-BR')} |`),
  ].join('\n');
};

const card = (options?: FichaOptions, tag = ''): Card => ({ text: ficha(options), tag });

describe('constantes', () => {
  it('soma só os cinco stats de combate', () => {
    expect(COMBAT_STATS).toEqual(['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF']);
  });
  it('limita a 8 fichas', () => expect(MAX_CARDS).toBe(8));
  it('emptyCard cria um objeto novo a cada chamada', () => {
    expect(emptyCard()).toEqual({ text: '', tag: '' });
    expect(emptyCard()).not.toBe(emptyCard());
  });
});

describe('formatação', () => {
  it('formatNumber arredonda e usa separador pt-BR', () => {
    expect(formatNumber(1234.6)).toBe('1.235');
    expect(formatNumber(12)).toBe('12');
  });
  it('formatPercent usa vírgula', () => expect(formatPercent(2.345, 1)).toBe('2,3'));
  it('formatSigned põe sinal', () => {
    expect(formatSigned(10)).toBe('+10');
    expect(formatSigned(-10)).toBe('-10');
  });
});

describe('nível do PvP', () => {
  it('não comprime até 150', () => {
    expect(pvpLevel(100)).toBe(100);
    expect(pvpLevel(150)).toBe(150);
  });
  it('reproduz os valores da wiki', () => {
    expect(Math.round(pvpLevel(1000))).toBe(352);
    expect(Math.abs(pvpLevel(3000) - 578)).toBeLessThan(1);
    expect(Math.round(pvpLevel(10000))).toBe(993);
  });
  it('realLevelFromPvp desfaz pvpLevel', () => {
    [50, 150, 397, 1000, 10000].forEach((level) => {
      expect(realLevelFromPvp(pvpLevel(level))).toBeCloseTo(level, 6);
    });
  });
});

describe('parseFicha', () => {
  it('lê nome, nível, shiny e stats', () => {
    expect(parseFicha(ficha({ shiny: true }))).toEqual({
      level: 1000,
      name: 'Pikachu',
      shiny: true,
      stats: { HP: 1000, ATK: 2000, DEF: 1500, 'SP.ATK': 1200, 'SP.DEF': 1300, SPD: 900 },
    });
  });
  it('aceita "Nivel" sem acento', () => {
    expect(parseFicha(ficha().replace('Nível', 'Nivel'))?.level).toBe(1000);
  });
  it('usa "Pokemon" sem espécie', () => {
    expect(parseFicha(ficha().replace(/Espécie:.*\n/, ''))?.name).toBe('Pokemon');
  });
  it('retorna null sem nível', () => {
    expect(parseFicha(ficha().replace(/Nível:.*\n/, ''))).toBeNull();
  });
  it('retorna null se faltar um stat', () => {
    expect(parseFicha(ficha().replace(/\| SPD .*/, ''))).toBeNull();
  });
  it('parseCard ignora texto vazio', () => {
    expect(parseCard({ text: '   ', tag: '' })).toBeNull();
  });
});

describe('cardStatus', () => {
  it('aguardando', () => expect(cardStatus(emptyCard())).toEqual({ ok: false, text: 'Aguardando a ficha.' }));
  it('ficha inválida', () => expect(cardStatus({ text: 'lixo', tag: '' }).ok).toBe(false));
  it('ficha válida com tag e shiny', () => {
    expect(cardStatus(card({ shiny: true }, ' alt '))).toEqual({ ok: true, text: 'Pikachu ✨ (alt) · Nv 1.000' });
  });
});

describe('compare', () => {
  const cards = [
    card({ name: 'A', level: '100' }),
    emptyCard(),
    card({ name: 'B', level: '200', stats: { HP: 4000 } }, 'P3'),
  ];

  it('na hunt usa os stats da ficha', () => {
    const { entries, bestIndex, usePvp } = compare(cards, 'pve', 0, false);
    expect(usePvp).toBe(false);
    expect(entries).toHaveLength(2);
    expect(entries[0].sum).toBe(1000 + 2000 + 1500 + 1200 + 1300);
    expect(entries[1].pokemon).toMatchObject({ name: 'B', tag: 'P3', number: 3 });
    expect(bestIndex).toBe(1);
  });

  it('no mesmo nível escala pelo nível escolhido', () => {
    const { entries, bestIndex } = compare(cards, 'igual', 200, false);
    expect(entries[0].scaled.HP).toBe(2000);
    expect(entries[1].scaled.HP).toBe(4000);
    expect(entries[0].sum).toBe(14000);
    expect(bestIndex).toBe(0);
  });

  it('no PvP comprime o nível', () => {
    const { entries, usePvp } = compare(cards, 'pvp', 0, false);
    expect(usePvp).toBe(true);
    expect(entries[0].effectiveLevel).toBe(100);
    expect(entries[1].effectiveLevel).toBeCloseTo(pvpLevel(200));
  });

  it('sem fichas retorna lista vazia', () => {
    expect(compare([emptyCard()], 'pvp', 0, false).entries).toEqual([]);
  });
});

describe('buildVerdict', () => {
  it('precisa de ao menos dois', () => {
    const { entries, bestIndex } = compare([card()], 'pve', 0, false);
    expect(buildVerdict(entries, bestIndex)).toBeNull();
  });

  it('aponta vantagens e desvantagens', () => {
    const { entries, bestIndex } = compare(
      [card({ name: 'A' }), card({ name: 'B', stats: { HP: 3000, DEF: 1000 } })],
      'pve', 0, false,
    );
    const verdict = buildVerdict(entries, bestIndex);
    expect(verdict?.best.pokemon.name).toBe('B');
    expect(verdict?.second.pokemon.name).toBe('A');
    expect(verdict?.win).toEqual([{ stat: 'HP', diff: 2000 }]);
    expect(verdict?.lose).toEqual([{ stat: 'DEF', diff: -500 }]);
    expect(verdict?.tie).toBe(false);
  });

  it('detecta quase empate', () => {
    const { entries, bestIndex } = compare([card(), card({ stats: { HP: 1100 } })], 'pve', 0, false);
    expect(buildVerdict(entries, bestIndex)?.tie).toBe(true);
  });
});

describe('buildRows', () => {
  it('calcula posição, destaques e nível para igualar', () => {
    const { entries, bestIndex, usePvp } = compare(
      [card({ name: 'A', level: '100' }), card({ name: 'B', level: '100', stats: { HP: 3000 } })],
      'pve', 0, false,
    );
    const rows = buildRows(entries, bestIndex, usePvp);
    expect(rows.map((row) => row.position)).toEqual([2, 1]);
    expect(rows[1].isBest).toBe(true);
    expect(rows[1].diffPercent).toBeNull();
    expect(rows[1].isTop.HP).toBe(true);
    expect(rows[0].isTop.HP).toBe(false);
    expect(rows[0].diffPercent).toBeCloseTo((7000 / 9000 - 1) * 100);
    expect(rows[0].levelToMatch).toBeCloseTo((9000 * 100) / 7000);
  });

  it('mostra o nível que conta no PvP', () => {
    const { entries, bestIndex, usePvp } = compare([card({ level: '1.000' })], 'pvp', 0, false);
    expect(buildRows(entries, bestIndex, usePvp)[0].countsAs).toBeCloseTo(pvpLevel(1000));
  });

  it('topByStat pega o máximo de cada stat', () => {
    const { entries } = compare([card(), card({ stats: { ATK: 5000 } })], 'pve', 0, false);
    expect(topByStat(entries).ATK).toBe(5000);
  });
});
