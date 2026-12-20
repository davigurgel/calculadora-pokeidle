import { describe, expect, it } from 'vitest';
import {
  COMBAT_STATS, MAX_CARDS, buildRanking, buildRows, buildVerdict, cardStatus, compare, emptyCard,
  formatDifference, formatNumber, formatPercent, parseCard, parseFicha, pvpLevel, realLevelFromPvp, statsLed,
  topByStat,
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
  it('formatDifference usa uma casa decimal abaixo de 10%', () => {
    expect(formatDifference(0.44)).toBe('0,4');
    expect(formatDifference(9.96)).toBe('10,0');
    expect(formatDifference(23.6)).toBe('24');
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

// A: base. B: mais HP e menos DEF. C: mais ATK, mas menor no total.
const trio = () => compare(
  [
    card({ name: 'A', level: '100' }),
    card({ name: 'B', level: '100', stats: { HP: 3000, DEF: 1000 } }),
    card({ name: 'C', level: '100', stats: { HP: 500, ATK: 2500, DEF: 1200 } }),
  ],
  'pve', 0, false,
);

describe('buildVerdict', () => {
  it('precisa de ao menos dois', () => {
    const { entries, bestIndex } = compare([card()], 'pve', 0, false);
    expect(buildVerdict(entries, bestIndex)).toBeNull();
  });

  it('compara o melhor com o 2º colocado', () => {
    const { entries, bestIndex } = trio();
    const verdict = buildVerdict(entries, bestIndex);
    expect(verdict?.best.pokemon.name).toBe('B');
    expect(verdict?.second.pokemon.name).toBe('A');
    expect(verdict?.gap).toBeCloseTo((8500 / 7000 - 1) * 100);
    expect(verdict?.tie).toBe(false);
  });

  it('detecta quase empate', () => {
    const { entries, bestIndex } = compare([card(), card({ stats: { HP: 1100 } })], 'pve', 0, false);
    expect(buildVerdict(entries, bestIndex)?.tie).toBe(true);
  });
});

describe('statsLed', () => {
  it('lista os stats em que o pokemon é o maior de todos', () => {
    const { entries } = trio();
    expect(statsLed(entries[0], entries)).toEqual(['DEF', 'SP.ATK', 'SP.DEF']);
    expect(statsLed(entries[1], entries)).toEqual(['HP', 'SP.ATK', 'SP.DEF']);
    expect(statsLed(entries[2], entries)).toEqual(['ATK', 'SP.ATK', 'SP.DEF']);
  });

  it('fica vazio quando só há um pokemon', () => {
    const { entries } = compare([card()], 'pve', 0, false);
    expect(statsLed(entries[0], entries)).toEqual([]);
  });

  it('topByStat pega o máximo de cada stat', () => {
    const { entries } = trio();
    expect(topByStat(entries)).toMatchObject({ HP: 3000, ATK: 2500, DEF: 1500 });
  });
});

describe('buildRanking', () => {
  it('ordena do maior para o menor poder total', () => {
    const { entries, bestIndex, usePvp } = trio();
    const ranking = buildRanking(entries, bestIndex, usePvp);
    expect(ranking.map((item) => item.entry.pokemon.name)).toEqual(['B', 'A', 'C']);
    expect(ranking.map((item) => item.position)).toEqual([1, 2, 3]);
    expect(ranking[0].isBest).toBe(true);
  });

  it('mostra quanto cada um fica abaixo do 1º e em que nível o alcançaria', () => {
    const { entries, bestIndex, usePvp } = trio();
    const [first, second] = buildRanking(entries, bestIndex, usePvp);
    expect(first.percentOfBest).toBe(100);
    expect(first.behindPercent).toBeNull();
    expect(first.levelToMatch).toBeNull();
    expect(second.percentOfBest).toBeCloseTo((7000 / 8500) * 100);
    expect(second.behindPercent).toBeCloseTo((1 - 7000 / 8500) * 100);
    expect(second.levelToMatch).toBeCloseTo((8500 * 100) / 7000);
  });

  it('dá a mesma posição a quem empata', () => {
    const { entries, bestIndex, usePvp } = compare([card(), card()], 'pve', 0, false);
    const ranking = buildRanking(entries, bestIndex, usePvp);
    expect(ranking.map((item) => item.position)).toEqual([1, 1]);
    expect(ranking[1].behindPercent).toBeNull();
    expect(ranking[1].levelToMatch).toBeNull();
  });

  it('mostra o nível que conta no PvP', () => {
    const { entries, bestIndex, usePvp } = compare([card({ level: '1.000' })], 'pvp', 0, false);
    expect(buildRanking(entries, bestIndex, usePvp)[0].countsAs).toBeCloseTo(pvpLevel(1000));
  });

  it('não mostra o nível que conta fora do PvP', () => {
    const { entries, bestIndex, usePvp } = compare([card({ level: '1.000' })], 'pve', 0, false);
    expect(buildRanking(entries, bestIndex, usePvp)[0].countsAs).toBeNull();
  });
});

describe('buildRows', () => {
  it('marca o maior de cada stat e quanto os outros ficam abaixo', () => {
    const { entries, bestIndex } = trio();
    const [rowB, rowA, rowC] = buildRows(entries, bestIndex);
    expect(rowB.entry.pokemon.name).toBe('B');
    expect(rowB.cells.HP).toEqual({ value: 3000, isTop: true, behindPercent: null });
    expect(rowA.cells.HP.isTop).toBe(false);
    expect(rowA.cells.HP.behindPercent).toBeCloseTo((1 - 1000 / 3000) * 100);
    expect(rowC.cells.ATK.isTop).toBe(true);
    expect(rowB.total.isTop).toBe(true);
    expect(rowC.total.behindPercent).toBeCloseTo((1 - 6700 / 8500) * 100);
  });
});
