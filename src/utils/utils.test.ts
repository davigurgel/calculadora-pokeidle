import { describe, expect, it } from 'vitest';
import {
  COMBAT_STATS, MAX_CARDS, buildRanking, buildRows, buildVerdict, cardStatus, compare, emptyCard, initialCompareState, isInitialCompareState,
  arenaLevel, formatDifference, formatGrade, formatNumber, formatPercent, gradeBand, parseCard, parseFicha, potencyColor, qualityColor, ivTotalColor, cutTier,
  realLevelFor, statsLed, tabFromHash, topByStat,
} from './utils';
import i18n from '../i18n/i18n';
import gengarEnglish from './fixtures/gengar.en.txt?raw';
import gengarSpanish from './fixtures/gengar.es.txt?raw';
import megaDragonite from './fixtures/mega-dragonite.txt?raw';
import gengar from './fixtures/gengar.txt?raw';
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

describe('estado inicial do Comparar', () => {
  it('começa com 3 fichas vazias, PvP e o nível de cada ficha', () => {
    const state = initialCompareState();
    expect(state.cards).toEqual([emptyCard(), emptyCard(), emptyCard()]);
    expect(state.arena).toBe('pvp');
    expect(state.levelMode).toBe('ficha');
    expect(state.levelInput).toBe('1000');
    expect(isInitialCompareState(state)).toBe(true);
  });

  it('cria cartões novos a cada chamada', () => {
    expect(initialCompareState().cards[0]).not.toBe(initialCompareState().cards[0]);
  });

  it('percebe qualquer mudança', () => {
    const initial = initialCompareState();
    expect(isInitialCompareState({ ...initial, arena: 'hunt' })).toBe(false);
    expect(isInitialCompareState({ ...initial, levelMode: 'igual' })).toBe(false);
    expect(isInitialCompareState({ ...initial, levelInput: '500' })).toBe(false);
    expect(isInitialCompareState({ ...initial, cards: [emptyCard()] })).toBe(false);
    expect(isInitialCompareState({ ...initial, cards: [{ text: '', tag: 'alt' }, emptyCard(), emptyCard()] })).toBe(false);
    expect(isInitialCompareState({ ...initial, cards: [{ text: 'ficha', tag: '' }, emptyCard(), emptyCard()] })).toBe(false);
  });
});

describe('formatação', () => {
  it('formatNumber arredonda e usa o separador do idioma', () => {
    expect(formatNumber(1234.6, 'pt-BR')).toBe('1.235');
    expect(formatNumber(1234.6, 'en-US')).toBe('1,235');
    expect(formatNumber(12345, 'es-ES')).toBe('12.345');
    expect(formatNumber(12, 'pt-BR')).toBe('12');
  });
  it('formatPercent usa o separador decimal do idioma', () => {
    expect(formatPercent(2.345, 'pt-BR', 1)).toBe('2,3');
    expect(formatPercent(2.345, 'en-US', 1)).toBe('2.3');
  });
  it('formatDifference usa uma casa decimal abaixo de 10%', () => {
    expect(formatDifference(0.44, 'pt-BR')).toBe('0,4');
    expect(formatDifference(9.96, 'pt-BR')).toBe('10,0');
    expect(formatDifference(23.6, 'pt-BR')).toBe('24');
    expect(formatDifference(0.44, 'en-US')).toBe('0.4');
  });
});

describe('réguas de nível', () => {
  it('todas contam o nível inteiro até 150', () => {
    (['hunt', 'pvp', 'guerra', 'showdown'] as const).forEach((arena) => {
      expect(arenaLevel(arena, 100)).toBe(100);
      expect(arenaLevel(arena, 150)).toBe(150);
    });
  });

  it('hunt nunca comprime', () => expect(arenaLevel('hunt', 10000)).toBe(10000));

  it('PvP reproduz a tabela da wiki', () => {
    expect(Math.round(arenaLevel('pvp', 200))).toBe(171);
    expect(Math.round(arenaLevel('pvp', 300))).toBe(205);
    expect(Math.round(arenaLevel('pvp', 1000))).toBe(352);
    expect(Math.abs(arenaLevel('pvp', 3000) - 578)).toBeLessThan(1);
    expect(Math.round(arenaLevel('pvp', 10000))).toBe(993);
  });

  it('PvP: dobrar o nível rende +37%', () => {
    expect(arenaLevel('pvp', 2000) / arenaLevel('pvp', 1000)).toBeCloseTo(1.366, 3);
  });

  it('Guerra de Guilds reproduz a tabela da wiki', () => {
    expect(Math.round(arenaLevel('guerra', 1000))).toBe(219);
    expect(Math.round(arenaLevel('guerra', 3000))).toBe(273);
    expect(Math.round(arenaLevel('guerra', 10000))).toBe(347);
  });

  it('Guerra de Guilds: dobrar o nível rende +15%', () => {
    expect(arenaLevel('guerra', 2000) / arenaLevel('guerra', 1000)).toBeCloseTo(1.149, 3);
  });

  it('Showdown trava no 150', () => {
    expect(arenaLevel('showdown', 200)).toBe(150);
    expect(arenaLevel('showdown', 10000)).toBe(150);
  });

  it('realLevelFor desfaz arenaLevel', () => {
    (['hunt', 'pvp', 'guerra'] as const).forEach((arena) => {
      [50, 150, 397, 1000, 10000].forEach((level) => {
        expect(realLevelFor(arena, arenaLevel(arena, level))).toBeCloseTo(level, 4);
      });
    });
  });

  it('no Showdown não existe nível que lute acima de 150', () => {
    expect(realLevelFor('showdown', 120)).toBe(120);
    expect(realLevelFor('showdown', 151)).toBeNull();
  });
});

describe('parseFicha', () => {
  it('lê nome, nível, shiny e stats', () => {
    expect(parseFicha(ficha({ shiny: true }))).toMatchObject({
      level: 1000,
      name: 'Pikachu',
      shiny: true,
      stats: { HP: 1000, ATK: 2000, DEF: 1500, 'SP.ATK': 1200, 'SP.DEF': 1300, SPD: 900 },
    });
  });

  it('lê a ficha real do jogo (Gengar)', () => {
    expect(parseFicha(gengar)).toEqual({
      level: 1273,
      name: 'Gengar',
      dexNumber: 94,
      types: ['GHOST', 'POISON'],
      shiny: true,
      potency: 1,
      power: 8513,
      grade: 6.647,
      zMove: false,
      aoe: false,
      quality: 1.461,
      qualityRank: 90,
      ivTotal: 127,
      ivMax: 192,
      refineTotal: null,
      ivs: { HP: 22, ATK: 19, DEF: 27, 'SP.ATK': 20, 'SP.DEF': 22, SPD: 17 },
      stats: { HP: 5694, ATK: 5327, DEF: 5896, 'SP.ATK': 8793, 'SP.DEF': 6155, SPD: 7884 },
      baseStats: { HP: 60, ATK: 65, DEF: 60, 'SP.ATK': 130, 'SP.DEF': 75, SPD: 110 },
    });
  });

  it('lê a ficha com a coluna Refino (Mega Dragonite refinado)', () => {
    expect(parseFicha(megaDragonite)).toEqual({
      level: 4129,
      name: 'Mega Dragonite',
      dexNumber: 3149,
      types: ['DRAGON', 'FLYING'],
      shiny: true,
      potency: 1,
      power: 26516,
      grade: 5.929,
      zMove: true,
      aoe: false,
      quality: 0.979,
      qualityRank: 9,
      ivTotal: 137,
      ivMax: 192,
      refineTotal: 3,
      ivs: { HP: 7, ATK: 17, DEF: 29, 'SP.ATK': 32, 'SP.DEF': 26, SPD: 26 },
      stats: { HP: 12868, ATK: 19242, DEF: 21191, 'SP.ATK': 25575, 'SP.DEF': 21556, SPD: 18452 },
      baseStats: { HP: 91, ATK: 124, DEF: 115, 'SP.ATK': 145, 'SP.DEF': 125, SPD: 100 },
    });
  });

  it('sem a coluna Refino, não confunde o IV com o refino', () => {
    const row = '| HP | 50 | 15 | 179 |';
    const withoutRefine = megaDragonite.replace(/\| HP \| 91 \| \+1 \| 7 \| 12,868 \|/, row);
    expect(parseFicha(withoutRefine)).toMatchObject({
      baseStats: { HP: 50 }, ivs: { HP: 15 }, stats: { HP: 179 },
    });
  });

  it('lê a ficha copiada com o jogo em inglês e em espanhol', () => {
    const expected = {
      level: 1276,
      name: 'Gengar',
      dexNumber: 94,
      types: ['GHOST', 'POISON'],
      shiny: true,
      potency: 1,
      power: 8533,
      grade: 6.647,
      zMove: false,
      aoe: false,
      quality: 1.461,
      qualityRank: 90,
      ivTotal: 127,
      ivMax: 192,
      refineTotal: null,
      ivs: { HP: 22, ATK: 19, DEF: 27, 'SP.ATK': 20, 'SP.DEF': 22, SPD: 17 },
      stats: { HP: 5707, ATK: 5340, DEF: 5910, 'SP.ATK': 8813, 'SP.DEF': 6169, SPD: 7902 },
      baseStats: { HP: 60, ATK: 65, DEF: 60, 'SP.ATK': 130, 'SP.DEF': 75, SPD: 110 },
    };
    expect(parseFicha(gengarEnglish)).toEqual(expected);
    expect(parseFicha(gengarSpanish)).toEqual(expected);
  });

  it('marca Z-Move e AoE nas fichas em inglês e espanhol', () => {
    const english = gengarEnglish
      .replace('Z-Move: none (no elemental TM)', 'Z-Move: GHOST (Special)')
      .replace('AoE TM: no', 'AoE TM: yes');
    const spanish = gengarSpanish
      .replace('Z-Move: ninguno (sin TM elemental)', 'Z-Move: GHOST (Especial)')
      .replace('TM AoE: no', 'TM AoE: sí');
    expect(parseFicha(english)).toMatchObject({ zMove: true, aoe: true });
    expect(parseFicha(spanish)).toMatchObject({ zMove: true, aoe: true });
    expect(parseFicha(gengarEnglish.replace('Shiny: yes', 'Shiny: no'))?.shiny).toBe(false);
  });

  it('marca Z-Move e TM AoE quando a ficha tem', () => {
    const withMoves = gengar
      .replace('Z-Move: nenhum (sem TM elemental)', 'Z-Move: GHOST (Especial)')
      .replace('TM AoE: não', 'TM AoE: sim');
    expect(parseFicha(withMoves)).toMatchObject({ zMove: true, aoe: true });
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
  const portuguese = i18n.getFixedT('pt-BR');
  it('aguardando', () => expect(cardStatus(emptyCard(), portuguese)).toEqual({ ok: false, text: 'Aguardando a ficha.' }));
  it('ficha inválida', () => expect(cardStatus({ text: 'lixo', tag: '' }, portuguese).ok).toBe(false));
  it('ficha válida com tag e shiny', () => {
    expect(cardStatus(card({ shiny: true }, ' alt '), portuguese)).toEqual({ ok: true, text: 'Pikachu ✨ (alt) · Nv 1.000' });
  });
  it('no idioma escolhido', () => {
    expect(cardStatus(card({ shiny: true }, ' alt '), i18n.getFixedT('en-US')))
      .toEqual({ ok: true, text: 'Pikachu ✨ (alt) · Lv 1,000' });
    expect(cardStatus(emptyCard(), i18n.getFixedT('es-ES')).text).toBe('Esperando la ficha.');
  });
});

describe('compare', () => {
  const cards = [
    card({ name: 'A', level: '100' }),
    emptyCard(),
    card({ name: 'B', level: '200', stats: { HP: 4000 } }, 'P3'),
  ];

  it('na hunt usa os stats da ficha', () => {
    const { entries, bestIndex } = compare(cards, 'hunt', 'ficha', 0);
    expect(entries).toHaveLength(2);
    expect(entries[0].sum).toBe(1000 + 2000 + 1500 + 1200 + 1300);
    expect(entries[1].pokemon).toMatchObject({ name: 'B', tag: 'P3', number: 3 });
    expect(bestIndex).toBe(1);
  });

  it('no mesmo nível escala pelo nível escolhido', () => {
    const { entries, bestIndex } = compare(cards, 'hunt', 'igual', 200);
    expect(entries[0].scaled.HP).toBe(2000);
    expect(entries[1].scaled.HP).toBe(4000);
    expect(entries[0].sum).toBe(14000);
    expect(bestIndex).toBe(0);
  });

  it('no PvP comprime o nível', () => {
    const { entries } = compare(cards, 'pvp', 'ficha', 0);
    expect(entries[0].effectiveLevel).toBe(100);
    expect(entries[1].effectiveLevel).toBeCloseTo(arenaLevel('pvp', 200));
  });

  it('no mesmo nível aplica a régua da arena', () => {
    const { entries } = compare(cards, 'guerra', 'igual', 1000);
    expect(entries[0].shownLevel).toBe(1000);
    expect(entries[0].effectiveLevel).toBeCloseTo(arenaLevel('guerra', 1000));
  });

  it('sem fichas retorna lista vazia', () => {
    expect(compare([emptyCard()], 'pvp', 'ficha', 0).entries).toEqual([]);
  });
});

// A: base. B: mais HP e menos DEF. C: mais ATK, mas menor no total.
const trio = () => compare(
  [
    card({ name: 'A', level: '100' }),
    card({ name: 'B', level: '100', stats: { HP: 3000, DEF: 1000 } }),
    card({ name: 'C', level: '100', stats: { HP: 500, ATK: 2500, DEF: 1200 } }),
  ],
  'hunt', 'ficha', 0,
);

describe('buildVerdict', () => {
  it('precisa de ao menos dois', () => {
    const { entries, bestIndex } = compare([card()], 'hunt', 'ficha', 0);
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
    const { entries, bestIndex } = compare([card(), card({ stats: { HP: 1100 } })], 'hunt', 'ficha', 0);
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
    const { entries } = compare([card()], 'hunt', 'ficha', 0);
    expect(statsLed(entries[0], entries)).toEqual([]);
  });

  it('topByStat pega o máximo de cada stat', () => {
    const { entries } = trio();
    expect(topByStat(entries)).toMatchObject({ HP: 3000, ATK: 2500, DEF: 1500 });
  });
});

describe('buildRanking', () => {
  it('ordena do maior para o menor poder total', () => {
    const { entries, bestIndex } = trio();
    const ranking = buildRanking(entries, bestIndex, 'hunt');
    expect(ranking.map((item) => item.entry.pokemon.name)).toEqual(['B', 'A', 'C']);
    expect(ranking.map((item) => item.position)).toEqual([1, 2, 3]);
    expect(ranking[0].isBest).toBe(true);
  });

  it('mostra quanto cada um fica abaixo do 1º e em que nível o alcançaria', () => {
    const { entries, bestIndex } = trio();
    const [first, second] = buildRanking(entries, bestIndex, 'hunt');
    expect(first.percentOfBest).toBe(100);
    expect(first.behindPercent).toBeNull();
    expect(first.levelToMatch).toBeNull();
    expect(second.percentOfBest).toBeCloseTo((7000 / 8500) * 100);
    expect(second.behindPercent).toBeCloseTo((1 - 7000 / 8500) * 100);
    expect(second.levelToMatch).toBeCloseTo((8500 * 100) / 7000);
  });

  it('dá a mesma posição a quem empata', () => {
    const { entries, bestIndex } = compare([card(), card()], 'hunt', 'ficha', 0);
    const ranking = buildRanking(entries, bestIndex, 'hunt');
    expect(ranking.map((item) => item.position)).toEqual([1, 1]);
    expect(ranking[1].behindPercent).toBeNull();
    expect(ranking[1].levelToMatch).toBeNull();
  });

  it('mostra o nível com que luta quando a arena comprime', () => {
    const { entries, bestIndex } = compare([card({ level: '1.000' })], 'pvp', 'ficha', 0);
    expect(buildRanking(entries, bestIndex, 'pvp')[0].countsAs).toBeCloseTo(arenaLevel('pvp', 1000));
  });

  it('não mostra o nível com que luta na hunt', () => {
    const { entries, bestIndex } = compare([card({ level: '1.000' })], 'hunt', 'ficha', 0);
    expect(buildRanking(entries, bestIndex, 'hunt')[0].countsAs).toBeNull();
  });

  it('converte o nível para empatar pela régua da arena', () => {
    const { entries, bestIndex } = compare(
      [card({ name: 'A', level: '1.000', stats: { HP: 5000 } }), card({ name: 'B', level: '1.000' })],
      'pvp', 'ficha', 0,
    );
    const second = buildRanking(entries, bestIndex, 'pvp')[1];
    const fightingLevel = (entries[0].sum * 100) / entries[1].sumAt100;
    expect(second.levelToMatch).toBeCloseTo(realLevelFor('pvp', fightingLevel) ?? 0);
    expect(second.matchUnreachable).toBe(false);
  });

  it('avisa quando o teto do Showdown impede o empate', () => {
    const { entries, bestIndex } = compare(
      [card({ name: 'A', level: '200', stats: { HP: 9000 } }), card({ name: 'B', level: '200' })],
      'showdown', 'ficha', 0,
    );
    const second = buildRanking(entries, bestIndex, 'showdown')[1];
    expect(second.levelToMatch).toBeNull();
    expect(second.matchUnreachable).toBe(true);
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

describe('abas', () => {
  it('lê a aba da URL', () => {
    expect(tabFromHash('#xp')).toBe('xp');
    expect(tabFromHash('#comparar')).toBe('comparar');
    expect(tabFromHash('#mercado')).toBe('mercado');
  });
  it('volta para Comparar com hash vazio ou desconhecido', () => {
    expect(tabFromHash('')).toBe('comparar');
    expect(tabFromHash('#outra')).toBe('comparar');
  });
});

describe('nota da Calculadora', () => {
  it('cada ponto de nota é uma faixa; no limite fica na de baixo', () => {
    expect(gradeBand(0)).toBe(0);
    expect(gradeBand(0.5)).toBe(0);
    expect(gradeBand(1)).toBe(0);
    expect(gradeBand(1.001)).toBe(1);
    expect(gradeBand(6.647)).toBe(6);
    expect(gradeBand(9.99)).toBe(9);
    expect(gradeBand(10)).toBe(9);
  });

  it('escreve a nota como o idioma escreve, com 3 casas', () => {
    expect(formatGrade(6.647, 'pt-BR')).toBe('6,647');
    expect(formatGrade(6.647, 'en-US')).toBe('6.647');
    expect(formatGrade(7.5, 'es-ES')).toBe('7,500');
  });

  it('ficha sem nota (lendário) fica sem nota', () => {
    expect(parseFicha(gengar.replace(/- Nota da Calculadora:[^\n]*\n/, ''))?.grade).toBeNull();
  });
});

describe('cores das faixas', () => {
  it('cada potência tem a sua cor, de P1 a P5', () => {
    expect(potencyColor(1)).toBe('var(--tier-1)');
    expect(potencyColor(5)).toBe('var(--tier-5)');
    expect(potencyColor(9)).toBe('var(--tier-5)');
  });

  it('a faixa é quantos cortes o valor passou', () => {
    expect(cutTier(1.0, [1.1, 1.3, 1.5, 1.7])).toBe(1);
    expect(cutTier(1.3, [1.1, 1.3, 1.5, 1.7])).toBe(3);
    expect(cutTier(0.8 + 0.9, [1.1, 1.3, 1.5, 1.7])).toBe(5);
    expect(cutTier(192, [99, 137, 165, 184])).toBe(5);
  });

  // Os selos das vendas do Mercado do jogo de 21/12/2026: cada valor com a cor que o jogo mostrou.
  const COLORS = ['', 'cinza', 'verde', 'azul', 'roxo', 'dourado'];
  const name = (color: string) => COLORS[Number(/\d/.exec(color)?.[0])];

  it('bate com os selos de IV do jogo', () => {
    const seen: [number, string][] = [
      [36, 'cinza'], [87, 'cinza'], [93, 'cinza'], [94, 'cinza'],
      [109, 'verde'], [114, 'verde'], [116, 'verde'], [119, 'verde'],
      [102, 'verde'], [103, 'verde'], [104, 'verde'], [111, 'verde'], [112, 'verde'], [113, 'verde'], [115, 'verde'],
      [117, 'verde'], [118, 'verde'], [120, 'verde'], [121, 'verde'], [122, 'verde'], [123, 'verde'], [124, 'verde'],
      [125, 'verde'], [126, 'verde'], [127, 'verde'], [128, 'verde'], [130, 'verde'], [131, 'verde'], [132, 'verde'],
      [134, 'verde'], [135, 'verde'], [136, 'verde'],
      [137, 'azul'], [138, 'azul'], [139, 'azul'], [141, 'azul'], [158, 'azul'], [143, 'azul'], [144, 'azul'], [146, 'azul'], [147, 'azul'], [148, 'azul'], [150, 'azul'],
      [152, 'azul'], [153, 'azul'], [161, 'azul'], [163, 'azul'],
      [166, 'roxo'], [172, 'roxo'], [175, 'roxo'], [176, 'roxo'], [177, 'roxo'], [178, 'roxo'], [179, 'roxo'], [180, 'roxo'], [181, 'roxo'], [182, 'roxo'],
      [184, 'dourado'], [188, 'dourado'],
    ];
    seen.forEach(([total, color]) => expect([total, name(ivTotalColor(total))]).toEqual([total, color]));
  });

  it('bate com os selos de qualidade do jogo', () => {
    const seen: [number, string][] = [
      [0.892, 'cinza'], [0.946, 'cinza'], [1.038, 'cinza'], [1.043, 'cinza'], [1.044, 'cinza'], [1.06, 'cinza'], [1.076, 'cinza'], [1.094, 'cinza'],
      [1.129, 'verde'], [1.159, 'verde'], [1.213, 'verde'],
      [1.327, 'azul'], [1.341, 'azul'], [1.442, 'azul'],
      [1.542, 'roxo'], [1.555, 'roxo'], [1.557, 'roxo'], [1.56, 'roxo'], [1.577, 'roxo'], [1.593, 'roxo'],
      [1.72, 'dourado'], [1.771, 'dourado'],
      [1.304, 'azul'], [1.426, 'azul'], [1.486, 'azul'], [1.499, 'azul'],
      [1.514, 'roxo'], [1.568, 'roxo'], [1.581, 'roxo'], [1.588, 'roxo'], [1.592, 'roxo'], [1.595, 'roxo'],
      [1.777, 'dourado'], [1.783, 'dourado'], [1.784, 'dourado'], [1.79, 'dourado'],
      [1.302, 'azul'], [1.394, 'azul'], [1.419, 'azul'], [1.456, 'azul'], [1.484, 'azul'], [1.49, 'azul'], [1.495, 'azul'],
      [1.509, 'roxo'], [1.518, 'roxo'], [1.534, 'roxo'], [1.535, 'roxo'], [1.536, 'roxo'], [1.564, 'roxo'], [1.569, 'roxo'],
      [1.571, 'roxo'], [1.573, 'roxo'], [1.574, 'roxo'], [1.576, 'roxo'], [1.577, 'roxo'], [1.579, 'roxo'], [1.58, 'roxo'],
      [1.585, 'roxo'], [1.599, 'roxo'],
      [1.7, 'dourado'], [1.711, 'dourado'], [1.714, 'dourado'], [1.734, 'dourado'], [1.741, 'dourado'], [1.761, 'dourado'],
      [1.768, 'dourado'], [1.787, 'dourado'], [1.8, 'dourado'],
    ];
    seen.forEach(([quality, color]) => expect([quality, name(qualityColor(quality))]).toEqual([quality, color]));
  });
});
