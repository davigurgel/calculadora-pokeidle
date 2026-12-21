import { describe, expect, it } from 'vitest';
import i18n from '../i18n/i18n';
import gengar from './fixtures/gengar.txt?raw';
import megaDragonite from './fixtures/mega-dragonite.txt?raw';
import { isOutlandDex, spriteDexNumber } from './outland';
import {
  DEFAULT_BAND_SIZE, DEFAULT_ROLE_COUNTS, STRONGEST_ROLE_COUNTS, adviceText, clampBandSize, huntScore, huntScoreDetail, outOfRoleText, spriteUrl, teamShape, adviseCandidate, candidateLabel, buildTeam, buildTeamPlan, createRosterEntry,
  freeSlots, makeCandidate, powerAt, rangeOf, removeRosterEntry, restoreRosterEntry, setRoleCount, suggestRole, updateRosterEntry,
} from './team';
import type { Arena, RoleCounts, RosterEntry, Stat, TeamCandidate } from './types';
import { arenaLevel, parseFicha } from './utils';

type SheetOptions = {
  name: string;
  power: number;
  level?: number;
  dex?: number;
  shiny?: boolean;
  potency?: number;
  zMove?: string;
  aoe?: string;
  base: Record<Stat, number>;
  stats: Record<Stat, number>;
};

const STATS: Stat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'];

// Ficha no mesmo formato do "Copiar p/ ChatGPT" do jogo.
const sheet = (options: SheetOptions): string => [
  `- Espécie: ${options.name} (#${options.dex ?? 1}) — NORMAL`,
  `- Shiny: ${options.shiny ? 'sim' : 'não'}`,
  `- Nível: ${(options.level ?? 1000).toLocaleString('en-US')}`,
  `- Potência: P${options.potency ?? 1}`,
  `- Poder (⚔): ${options.power.toLocaleString('en-US')}`,
  '| Stat | Base da espécie | IV (1–32) | Stat atual |',
  ...STATS.map((stat) => `| ${stat} | ${options.base[stat]} | 20 | ${options.stats[stat].toLocaleString('en-US')} |`),
  `- Z-Move: ${options.zMove ?? 'nenhum'}`,
  `- TM AoE: ${options.aoe ?? 'não'}`,
].join('\n');

const carryBase = { HP: 60, ATK: 65, DEF: 60, 'SP.ATK': 130, 'SP.DEF': 75, SPD: 110 };
const meleeBase = { HP: 100, ATK: 80, DEF: 90, 'SP.ATK': 50, 'SP.DEF': 90, SPD: 50 };
const tankStats = { HP: 9000, ATK: 3000, DEF: 9000, 'SP.ATK': 2000, 'SP.DEF': 9000, SPD: 3000 };
const bruiserStats = { HP: 4000, ATK: 9000, DEF: 3000, 'SP.ATK': 2000, 'SP.DEF': 3000, SPD: 3000 };
const carryStats = { HP: 3000, ATK: 2000, DEF: 3000, 'SP.ATK': 9000, 'SP.DEF': 3000, SPD: 5000 };

type MonOptions = Partial<SheetOptions> & { name: string; power: number };

const tank = (options: MonOptions) => sheet({ base: meleeBase, stats: tankStats, ...options });
const bruiser = (options: MonOptions) => sheet({ base: meleeBase, stats: bruiserStats, ...options });
const carry = (options: MonOptions) => sheet({ base: carryBase, stats: carryStats, ...options });

const portuguese = i18n.getFixedT('pt-BR');

let nextId = 0;
const entry = (text: string, overrides: Partial<RosterEntry> = {}): RosterEntry => {
  const result = createRosterEntry(text, '', [], () => `id-${(nextId += 1)}`);
  if (!result.ok) throw new Error(result.reason);
  return { ...result.entry, ...overrides };
};

const candidatesOf = (roster: RosterEntry[], arena: Arena = 'hunt'): TeamCandidate[] =>
  roster.map((item) => {
    const candidate = makeCandidate(item, arena);
    if (!candidate) throw new Error('ficha inválida');
    return candidate;
  });

const strongCarries = (): RosterEntry[] =>
  ['Forte 1', 'Forte 2', 'Forte 3', 'Forte 4'].map((name) => entry(carry({ name, power: 9000 })));

const names = (candidates: { candidate: TeamCandidate }[]) => candidates.map((member) => member.candidate.pokemon.name);

describe('alcance (wiki: folga = SP.ATK − maior entre ATK e HP)', () => {
  const withSlack = (slack: number) => ({ ...carryBase, HP: 50, ATK: 100, 'SP.ATK': 100 + slack });

  it('separa corpo a corpo e as três distâncias', () => {
    expect(rangeOf(withSlack(0))).toBe(0);
    expect(rangeOf(withSlack(-10))).toBe(0);
    expect(rangeOf(withSlack(1))).toBe(2);
    expect(rangeOf(withSlack(24))).toBe(2);
    expect(rangeOf(withSlack(25))).toBe(3);
    expect(rangeOf(withSlack(49))).toBe(3);
    expect(rangeOf(withSlack(50))).toBe(4);
  });

  it('o HP também conta na folga', () => {
    expect(rangeOf({ ...carryBase, HP: 140, ATK: 65, 'SP.ATK': 130 })).toBe(0);
  });

  it('Gengar é 4🏹', () => {
    const pokemon = parseFicha(gengar);
    expect(pokemon && rangeOf(pokemon.baseStats)).toBe(4);
  });
});

describe('função sugerida', () => {
  it('à distância é Carry', () => {
    const pokemon = parseFicha(gengar);
    expect(pokemon && suggestRole(pokemon)).toBe('carry');
  });

  it('corpo a corpo que defende mais é Tank; que bate mais é Bruiser', () => {
    const tankPokemon = parseFicha(tank({ name: 'T', power: 1 }));
    const bruiserPokemon = parseFicha(bruiser({ name: 'B', power: 1 }));
    expect(tankPokemon && suggestRole(tankPokemon)).toBe('tank');
    expect(bruiserPokemon && suggestRole(bruiserPokemon)).toBe('bruiser');
  });
});

describe('poder', () => {
  const pokemon = parseFicha(gengar);
  if (!pokemon) throw new Error('ficha do Gengar inválida');

  it('é o ⚔ da ficha no nível da ficha', () => expect(powerAt(pokemon, 1273, 'hunt')).toBe(8513));

  it('escala com o nível', () => expect(powerAt(pokemon, 2546, 'hunt')).toBeCloseTo(8513 * 2));

  it('segue a régua da arena', () => {
    expect(powerAt(pokemon, 1273, 'pvp')).toBeCloseTo((8513 * arenaLevel('pvp', 1273)) / 1273);
    expect(powerAt(pokemon, 1273, 'showdown')).toBeCloseTo((8513 * 150) / 1273);
  });

  it('sem ⚔ usa a soma dos stats de combate', () => {
    const withoutPower = parseFicha(gengar.replace(/- Poder \(⚔\)[^\n]*\n/, ''));
    expect(withoutPower && powerAt(withoutPower, 1273, 'hunt')).toBe(5694 + 5327 + 5896 + 8793 + 6155);
  });
});

describe('composição', () => {
  it('o padrão é 1 Tank, 2 Bruisers e 2 Carries', () => {
    expect(DEFAULT_ROLE_COUNTS).toEqual({ tank: 1, bruiser: 2, carry: 2 });
    expect(freeSlots(DEFAULT_ROLE_COUNTS)).toBe(0);
  });

  it('"só os 5 mais fortes" são 5 vagas livres', () => expect(freeSlots(STRONGEST_ROLE_COUNTS)).toBe(5));

  it('setRoleCount não deixa passar de 5 nem ficar negativo', () => {
    expect(setRoleCount(DEFAULT_ROLE_COUNTS, 'tank', 4)).toEqual({ tank: 1, bruiser: 2, carry: 2 });
    expect(setRoleCount(STRONGEST_ROLE_COUNTS, 'tank', 9)).toEqual({ tank: 5, bruiser: 0, carry: 0 });
    expect(setRoleCount(DEFAULT_ROLE_COUNTS, 'carry', -1)).toEqual({ tank: 1, bruiser: 2, carry: 0 });
  });
});

describe('buildTeam', () => {
  const roster = [
    entry(tank({ name: 'Tank A', power: 5000 })),
    entry(tank({ name: 'Tank B', power: 9000 })),
    entry(bruiser({ name: 'Bruiser A', power: 7000 })),
    entry(bruiser({ name: 'Bruiser B', power: 3000 })),
    entry(bruiser({ name: 'Bruiser C', power: 8000 })),
    entry(carry({ name: 'Carry A', power: 6000 })),
    entry(carry({ name: 'Carry B', power: 9500 })),
    entry(carry({ name: 'Carry C', power: 2000 })),
  ];

  it('respeita a composição, com os mais fortes de cada função', () => {
    const team = buildTeam(candidatesOf(roster), DEFAULT_ROLE_COUNTS);
    expect(names(team)).toEqual(['Tank B', 'Bruiser C', 'Bruiser A', 'Carry B', 'Carry A']);
    expect(team.every((member) => !member.outOfRole)).toBe(true);
  });

  it('com 5 vagas livres pega os 5 mais fortes, de qualquer função', () => {
    const team = buildTeam(candidatesOf(roster), STRONGEST_ROLE_COUNTS);
    expect(names(team)).toEqual(['Carry B', 'Tank B', 'Bruiser C', 'Bruiser A', 'Carry A']);
    expect(team.every((member) => member.slot === 'livre')).toBe(true);
  });

  it('vaga sem candidato da função vai para o mais forte que sobrou', () => {
    const counts: RoleCounts = { tank: 3, bruiser: 1, carry: 1 };
    const team = buildTeam(candidatesOf(roster), counts);
    const filler = team.find((member) => member.outOfRole);
    expect(filler?.slot).toBe('tank');
    expect(filler?.candidate.pokemon.name).toBe('Bruiser A');
    expect(filler && outOfRoleText(filler, portuguese)).toBe(
      'Fora da função: não sobrou nenhum Tank na lista, então a vaga de Tank ficou com o mais forte que sobrou, um Bruiser.',
    );
  });

  it('a função escolhida na mão vale mais que a sugerida', () => {
    const custom = [...roster.slice(0, 7), entry(carry({ name: 'Virou Tank', power: 99000 }), { role: 'tank' })];
    expect(names(buildTeam(candidatesOf(custom), DEFAULT_ROLE_COUNTS))[0]).toBe('Virou Tank');
  });

  it('Z-Move desempata poderes iguais', () => {
    const tied = [
      ...strongCarries(),
      entry(carry({ name: 'Sem Z', power: 5000 })),
      entry(carry({ name: 'Com Z', power: 5000 }), { zMove: true }),
    ];
    const team = names(buildTeam(candidatesOf(tied), STRONGEST_ROLE_COUNTS));
    expect(team).toContain('Com Z');
    expect(team).not.toContain('Sem Z');
  });

  it('com menos de 5 pokemon, o time fica com todos', () => {
    expect(buildTeam(candidatesOf(roster.slice(0, 3)), DEFAULT_ROLE_COUNTS)).toHaveLength(3);
  });
});

describe('Showdown (wiki: não entram shiny, P5, Outland, Z-Move e TM AoE)', () => {
  it('deixa de fora quem não pode lutar e diz por quê', () => {
    const roster = [
      entry(carry({ name: 'Shiny', power: 9000, shiny: true })),
      entry(carry({ name: 'P5', power: 9000, potency: 5 })),
      entry(carry({ name: 'Outland', power: 9000, dex: 2001 })),
      entry(carry({ name: 'Com AoE', power: 9000 }), { aoe: true }),
      entry(carry({ name: 'Liberado', power: 1000 })),
      entry(carry({ name: 'Mega Garchomp', power: 500, dex: 3445 })),
    ];
    const candidates = candidatesOf(roster, 'showdown');
    expect(names(buildTeam(candidates, STRONGEST_ROLE_COUNTS))).toEqual(['Liberado', 'Mega Garchomp']);
    expect(candidates[5].blockers).toEqual([]);
    expect(adviseCandidate(candidates, candidates[0], STRONGEST_ROLE_COUNTS, 'showdown'))
      .toEqual({ kind: 'blocked', reasons: ['shiny'] });
    expect(candidates[3].blockers).toEqual(['aoe']);
  });

  it('a ficha de uma Mega não é variante de Outland: fica de fora por ser shiny e ter Z-Move', () => {
    const [candidate] = candidatesOf([entry(megaDragonite)], 'showdown');
    expect(candidate.pokemon.dexNumber).toBe(3149);
    expect(isOutlandDex(candidate.pokemon.dexNumber)).toBe(false);
    expect(spriteDexNumber(candidate.pokemon.name, candidate.pokemon.dexNumber)).toBe(149);
    expect(candidate.blockers).toEqual(['shiny', 'zMove']);
  });

  it('fora do Showdown todos podem', () => {
    const candidates = candidatesOf([entry(carry({ name: 'Shiny', power: 9000, shiny: true }))], 'pvp');
    expect(candidates[0].blockers).toEqual([]);
  });
});

describe('adviseCandidate', () => {
  // O time tem sempre 5 vagas: quatro fortes garantem que a disputa é pela 5ª.
  const counts = STRONGEST_ROLE_COUNTS;

  it('diz que está no time', () => {
    const candidates = candidatesOf([entry(carry({ name: 'Forte', power: 2000 }))]);
    expect(adviseCandidate(candidates, candidates[0], counts, 'pvp')).toEqual({ kind: 'inTeam' });
  });

  it('acha o menor nível para entrar e quem sai', () => {
    const strongAt100 = ['Forte 1', 'Forte 2', 'Forte 3', 'Forte 4'].map((name) => entry(carry({ name, power: 9000, level: 100 })));
    const candidates = candidatesOf([
      ...strongAt100,
      entry(carry({ name: 'Titular', power: 2000, level: 100 })),
      entry(carry({ name: 'Reserva', power: 1000, level: 100 })),
    ], 'guerra');
    const advice = adviseCandidate(candidates, candidates[5], counts, 'guerra');
    expect(advice.kind).toBe('enters');
    if (advice.kind !== 'enters') return;
    expect(powerAt(candidates[5].pokemon, advice.level, 'guerra')).toBeGreaterThan(candidates[4].power);
    expect(powerAt(candidates[5].pokemon, advice.level - 1, 'guerra')).toBeLessThanOrEqual(candidates[4].power);
    expect(advice.replaces.map((candidate) => candidate.pokemon.name)).toEqual(['Titular']);
  });

  it('segue a régua da arena para achar o nível', () => {
    const candidates = candidatesOf([
      ...strongCarries(),
      entry(carry({ name: 'Titular', power: 2000 })),
      entry(carry({ name: 'Reserva', power: 1000 })),
    ], 'pvp');
    const advice = adviseCandidate(candidates, candidates[5], counts, 'pvp');
    if (advice.kind !== 'enters') throw new Error(advice.kind);
    expect(powerAt(candidates[5].pokemon, advice.level, 'pvp')).toBeGreaterThan(candidates[4].power);
    expect(powerAt(candidates[5].pokemon, advice.level - 1, 'pvp')).toBeLessThanOrEqual(candidates[4].power);
  });

  it('avisa quando a composição não tem vaga para a função', () => {
    const onlyCarries: RoleCounts = { tank: 0, bruiser: 0, carry: 5 };
    const candidates = candidatesOf([
      ...strongCarries(),
      entry(carry({ name: 'Carry', power: 2000 })),
      entry(tank({ name: 'Tank', power: 1000 })),
    ]);
    expect(adviseCandidate(candidates, candidates[5], onlyCarries, 'pvp')).toEqual({ kind: 'never' });
  });

  it('no Showdown o teto do 150 pode impedir a entrada', () => {
    const candidates = candidatesOf([
      ...strongCarries(),
      entry(carry({ name: 'Titular', power: 2000, level: 150 })),
      entry(carry({ name: 'Reserva', power: 1000, level: 150 })),
    ], 'showdown');
    expect(adviseCandidate(candidates, candidates[5], counts, 'showdown')).toEqual({ kind: 'never' });
  });
});

describe('hunt (wiki: só o ativo luta; o AoE limpa o bando inteiro)', () => {
  const huntCandidates = (roster: RosterEntry[], bandSize = DEFAULT_BAND_SIZE): TeamCandidate[] =>
    roster.map((item) => {
      const candidate = makeCandidate(item, 'hunt', item.level, bandSize);
      if (!candidate) throw new Error('ficha inválida');
      return candidate;
    });

  it('com AoE o ⚔ vale pelo bando inteiro', () => {
    expect(huntScore(1000, true, 5)).toBe(5000);
    expect(huntScore(1000, false, 5)).toBe(1000);
  });

  it('a pontuação só conta o bando na hunt', () => {
    const withAoe = entry(carry({ name: 'AoE', power: 1000 }), { aoe: true });
    expect(makeCandidate(withAoe, 'hunt', withAoe.level, 4)?.score).toBe(4000);
    expect(makeCandidate(withAoe, 'pvp', withAoe.level, 4)?.score).toBe(makeCandidate(withAoe, 'pvp')?.power);
  });

  it('o time da hunt é um só, e ignora a composição', () => {
    expect(teamShape('hunt', DEFAULT_ROLE_COUNTS)).toEqual({ counts: STRONGEST_ROLE_COUNTS, size: 1 });
    expect(teamShape('pvp', DEFAULT_ROLE_COUNTS)).toEqual({ counts: DEFAULT_ROLE_COUNTS, size: 5 });
  });

  it('AoE com ⚔ menor vence quem bate mais forte sozinho', () => {
    const roster = [
      entry(carry({ name: 'Forte', power: 4000 })),
      entry(tank({ name: 'Varredor', power: 1000 }), { aoe: true }),
    ];
    const plan = buildTeamPlan(roster, DEFAULT_ROLE_COUNTS, 'hunt', 5);
    expect(names(plan.team)).toEqual(['Varredor']);
    expect(plan.advice[roster[1].id]).toEqual({ kind: 'inTeam' });
  });

  it('sem AoE precisa de nível vezes o bando para passar quem tem', () => {
    const roster = [
      entry(carry({ name: 'Varredor', power: 1000 }), { aoe: true }),
      entry(carry({ name: 'Sozinho', power: 1000 })),
    ];
    const plan = buildTeamPlan(roster, DEFAULT_ROLE_COUNTS, 'hunt', 5);
    const advice = plan.advice[roster[1].id];
    // Varredor pontua 1.000 × 5 = 5.000: no Nv 5.000 empata, no 5.001 passa.
    expect(advice.kind).toBe('enters');
    if (advice.kind !== 'enters') return;
    expect(advice.level).toBe(5001);
    expect(advice.replaces.map((candidate) => candidate.pokemon.name)).toEqual(['Varredor']);
  });

  it('ganhar AoE resolve sem subir nível', () => {
    const roster = [
      entry(carry({ name: 'Forte', power: 4000 })),
      entry(carry({ name: 'Fraco', power: 1000 }), { aoe: true }),
    ];
    expect(names(buildTeam(huntCandidates(roster, 3), STRONGEST_ROLE_COUNTS, 1))).toEqual(['Forte']);
    expect(names(buildTeam(huntCandidates(roster, 5), STRONGEST_ROLE_COUNTS, 1))).toEqual(['Fraco']);
  });

  it('mostra a conta do AoE só na hunt', () => {
    const [withAoe, without] = huntCandidates([
      entry(carry({ name: 'Varredor', power: 1000 }), { aoe: true }),
      entry(carry({ name: 'Sozinho', power: 1000 })),
    ], 6);
    expect(huntScoreDetail(withAoe, 'hunt', 6, portuguese)).toBe('⚔ 1.000 × 6 do bando (AoE) = 6.000');
    expect(huntScoreDetail(without, 'hunt', 6, portuguese)).toBeNull();
    expect(huntScoreDetail(withAoe, 'pvp', 6, portuguese)).toBeNull();
  });

  it('textos da hunt', () => {
    const [best, other] = huntCandidates([
      entry(carry({ name: 'Varredor', power: 1000 }), { aoe: true }),
      entry(carry({ name: 'Sozinho', power: 1000 })),
    ]);
    expect(adviceText({ kind: 'inTeam' }, best, 'hunt', portuguese)).toBe('Melhor para a hunt.');
    expect(adviceText({ kind: 'enters', level: 5001, replaces: [best] }, other, 'hunt', portuguese))
      .toBe('Precisa de Nv 5.001 para virar o melhor da hunt, no lugar de Varredor.');
  });

  it('o bando fica entre 1 e 30', () => {
    expect(clampBandSize(0)).toBe(1);
    expect(clampBandSize(7.8)).toBe(7);
    expect(clampBandSize(99)).toBe(30);
    expect(clampBandSize(Number.NaN)).toBe(DEFAULT_BAND_SIZE);
  });
});

describe('buildTeamPlan', () => {
  it('separa fichas que não dão mais para ler', () => {
    const good = entry(carry({ name: 'Ok', power: 1000 }));
    const broken: RosterEntry = { ...good, id: 'quebrado', text: 'lixo' };
    const plan = buildTeamPlan([good, broken], DEFAULT_ROLE_COUNTS, 'pvp');
    expect(plan.invalidIds).toEqual(['quebrado']);
    expect(plan.team).toHaveLength(1);
    expect(plan.advice[good.id]).toEqual({ kind: 'inTeam' });
  });
});

describe('textos', () => {
  const candidates = candidatesOf([
    ...strongCarries(),
    entry(carry({ name: 'Gengar', power: 2000, shiny: true }), { tag: 'P3' }),
    entry(carry({ name: 'Alakazam', power: 1000 })),
  ]);
  const [, , , , titular, reserva] = candidates;

  it('nome com shiny e identificação', () => {
    expect(candidateLabel(titular)).toBe('Gengar ✨ (P3)');
    expect(candidateLabel(reserva)).toBe('Alakazam');
  });

  it('explica cada situação', () => {
    expect(adviceText({ kind: 'inTeam' }, titular, 'pvp', portuguese)).toBe('No time.');
    expect(adviceText({ kind: 'enters', level: 2001, replaces: [titular] }, reserva, 'pvp', portuguese))
      .toBe('Precisa de Nv 2.001 para entrar no lugar de Gengar ✨ (P3).');
    expect(adviceText({ kind: 'blocked', reasons: ['shiny', 'zMove'] }, titular, 'showdown', portuguese))
      .toBe('Não pode lutar no Showdown: shiny e Z-Move.');
    expect(adviceText({ kind: 'never' }, reserva, 'showdown', portuguese))
      .toBe('Não entra no time, nem no teto do nível 150 do Showdown.');
    expect(adviceText({ kind: 'never' }, reserva, 'pvp', portuguese))
      .toBe('A composição não tem vaga para Carry: não entra em nenhum nível.');
  });

  it('em inglês e espanhol, com o número e a lista no padrão de cada idioma', () => {
    const english = i18n.getFixedT('en-US');
    const spanish = i18n.getFixedT('es-ES');
    expect(adviceText({ kind: 'enters', level: 2001, replaces: [titular, reserva] }, reserva, 'pvp', english))
      .toBe('Needs Lv 2,001 to get in, replacing Gengar ✨ (P3) and Alakazam.');
    expect(adviceText({ kind: 'blocked', reasons: ['shiny', 'outland'] }, titular, 'showdown', spanish))
      .toBe('No puede luchar en el Showdown: shiny y variante de Outland.');
    expect(adviceText({ kind: 'inTeam' }, titular, 'hunt', spanish)).toBe('Mejor para la hunt.');
  });

  it('lista mais de um que sai', () => {
    expect(adviceText({ kind: 'enters', level: 10, replaces: [titular, reserva, titular] }, reserva, 'guerra', portuguese))
      .toBe('Precisa de Nv 10 para entrar no lugar de Gengar ✨ (P3), Alakazam e Gengar ✨ (P3).');
  });
});

describe('sprite', () => {
  const base = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

  it('usa o número da Pokédex, com a versão shiny quando é shiny', () => {
    expect(spriteUrl(94, false)).toBe(`${base}/94.png`);
    expect(spriteUrl(94, true)).toBe(`${base}/shiny/94.png`);
  });

  it('sem número ou variante de Outland não tem sprite', () => {
    expect(spriteUrl(null, false)).toBeNull();
    expect(spriteUrl(0, false)).toBeNull();
    expect(spriteUrl(2001, true)).toBeNull();
    expect(spriteUrl(3149, true)).toBeNull();
  });
});

describe('lista de pokemon', () => {
  it('cadastra a ficha com nível, Z-Move e AoE dela', () => {
    const result = createRosterEntry(`  ${gengar}  `, ' alt ', [], () => 'novo');
    expect(result).toEqual({
      ok: true,
      entry: { id: 'novo', text: gengar.trim(), tag: 'alt', level: 1273, zMove: false, aoe: false, role: null },
    });
  });

  it('recusa ficha inválida e repetida', () => {
    expect(createRosterEntry('lixo', '', []).ok).toBe(false);
    const first = entry(gengar);
    const repeated = createRosterEntry(gengar, '', [first]);
    expect(repeated).toEqual({ ok: false, reason: 'duplicate' });
  });

  it('atualiza e remove pelo id', () => {
    const first = entry(gengar);
    const updated = updateRosterEntry([first], first.id, { level: 2000, zMove: true });
    expect(updated[0]).toMatchObject({ level: 2000, zMove: true });
    expect(removeRosterEntry(updated, first.id)).toEqual([]);
  });

  it('desfazer devolve o pokemon à posição em que estava', () => {
    const [first, second, third] = [entry(gengar), entry(gengar), entry(gengar)];
    const without = removeRosterEntry([first, second, third], second.id);
    expect(restoreRosterEntry(without, second, 1)).toEqual([first, second, third]);
  });

  it('desfazer vai para o fim se a lista encolheu, e não duplica', () => {
    const [first, second] = [entry(gengar), entry(gengar)];
    expect(restoreRosterEntry([first], second, 5)).toEqual([first, second]);
    expect(restoreRosterEntry([first, second], second, 0)).toEqual([first, second]);
  });
});
