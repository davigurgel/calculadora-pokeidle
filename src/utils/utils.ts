import type {
  Arena, ArenaRule, Card, CardStatus, CombatStat, Comparison, Entry, LevelMode, Pokemon, RankingItem, Row, Stat, StatCell, TabId, Verdict,
} from './types';

// ---------- Constantes ----------

export const COMBAT_STATS: CombatStat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF'];
export const ALL_STATS: Stat[] = [...COMBAT_STATS, 'SPD'];
export const MAX_CARDS = 8;
export const TIE_GAP = 3; // diferença (%) abaixo da qual o veredito fala em quase empate

// Réguas de nível da wiki: inteiro até 150 e, daí para cima, comprimido ou travado.
export const LEVEL_CAP = 150;
export const PVP_EXPONENT = 0.45; // PvP, Ginásio, Mundial: dobrar o nível rende +37% (1.000 conta 352)
export const GUILD_WAR_EXPONENT = 0.2; // Guerra de Guilds: dobrar o nível rende +15% (1.000 conta 219)

export const ARENAS: Record<Arena, ArenaRule> = {
  hunt: {
    label: 'Hunt (nível inteiro)',
    where: 'na hunt',
    short: 'na hunt',
  },
  pvp: {
    label: 'PvP Ranqueado, Ginásio e Mundial (comprimido acima do 150)',
    where: 'no PvP Ranqueado, Ginásio e Mundial',
    short: 'no PvP',
  },
  guerra: {
    label: 'Guerra de Guilds (comprime mais acima do 150)',
    where: 'na Guerra de Guilds',
    short: 'na Guerra',
  },
  showdown: {
    label: 'Showdown (teto no nível 150)',
    where: 'no Showdown',
    short: 'no Showdown',
  },
};

export const ARENA_OPTIONS = (Object.keys(ARENAS) as Arena[]).map((value) => ({ value, label: ARENAS[value].label }));

export const LEVEL_MODES: { value: LevelMode; label: string }[] = [
  { value: 'ficha', label: 'O nível de cada ficha' },
  { value: 'igual', label: 'Todos no mesmo nível' },
];

export const emptyCard = (): Card => ({ text: '', tag: '' });

export const TOAST_DURATION_MS = 8000; // tempo do aviso com "Desfazer" na tela

// ---------- Abas ----------

export const TABS: { id: TabId; label: string }[] = [
  { id: 'comparar', label: 'Comparar pokemon' },
  { id: 'xp', label: 'Calcular XP' },
  { id: 'time', label: 'Montar time' },
];

export const tabFromHash = (hash: string): TabId => {
  const id = hash.replace(/^#/, '');
  return TABS.some((tab) => tab.id === id) ? (id as TabId) : 'comparar';
};

// ---------- Formatação ----------

export const formatNumber = (value: number): string => Math.round(value).toLocaleString('pt-BR');

export const formatPercent = (value: number, digits = 0): string => value.toFixed(digits).replace('.', ',');

// Diferenças pequenas ganham uma casa decimal para não aparecerem como "0%".
export const formatDifference = (value: number): string => formatPercent(value, value < 10 ? 1 : 0);

const parseNumber = (text: string): number => parseInt(text.replace(/[^\d]/g, ''), 10);

// ---------- Réguas de nível ----------

const compress = (level: number, exponent: number): number =>
  level <= LEVEL_CAP ? level : LEVEL_CAP * Math.pow(level / LEVEL_CAP, exponent);

const expand = (level: number, exponent: number): number =>
  level <= LEVEL_CAP ? level : LEVEL_CAP * Math.pow(level / LEVEL_CAP, 1 / exponent);

// Nível com que o pokemon luta naquela arena.
export const arenaLevel = (arena: Arena, level: number): number => {
  if (arena === 'pvp') return compress(level, PVP_EXPONENT);
  if (arena === 'guerra') return compress(level, GUILD_WAR_EXPONENT);
  if (arena === 'showdown') return Math.min(level, LEVEL_CAP);
  return level;
};

// Nível real que luta como `fightingLevel` naquela arena; null se não existe (acima do teto do Showdown).
export const realLevelFor = (arena: Arena, fightingLevel: number): number | null => {
  if (arena === 'pvp') return expand(fightingLevel, PVP_EXPONENT);
  if (arena === 'guerra') return expand(fightingLevel, GUILD_WAR_EXPONENT);
  if (arena === 'showdown') return fightingLevel <= LEVEL_CAP ? fightingLevel : null;
  return fightingLevel;
};

// ---------- Leitura da ficha ----------

const isStat = (value: string): value is Stat => (ALL_STATS as string[]).includes(value);

export const parseFicha = (text: string): Pokemon | null => {
  const levelMatch = /N[ií]vel:\s*([\d.,]+)/i.exec(text);
  if (!levelMatch) return null;
  const level = parseNumber(levelMatch[1]);
  const stats: Partial<Record<Stat, number>> = {};
  const baseStats: Partial<Record<Stat, number>> = {};
  // Linha da tabela: | Stat | Base da espécie | IV | Stat atual |
  const statPattern = /\|\s*(HP|ATK|DEF|SP\.ATK|SP\.DEF|SPD)\s*\|\s*(\d+)\s*\|\s*\d+\s*\|\s*([\d.,]+)\s*\|/g;
  let statMatch: RegExpExecArray | null;
  while ((statMatch = statPattern.exec(text))) {
    if (isStat(statMatch[1])) {
      baseStats[statMatch[1]] = parseNumber(statMatch[2]);
      stats[statMatch[1]] = parseNumber(statMatch[3]);
    }
  }
  if (!level || ALL_STATS.some((stat) => !(stat in stats))) return null;
  const speciesLine = (/Esp[eé]cie:\s*([^\n]*)/i.exec(text)?.[1] ?? '').trim();
  const name = /^[^(—\n]+/.exec(speciesLine)?.[0].trim() || 'Pokemon';
  const dexMatch = /\(#(\d+)\)/.exec(speciesLine);
  const typesMatch = /—\s*(.+)$/.exec(speciesLine);
  const potencyMatch = /Pot[eê]ncia:\s*P(\d)/i.exec(text);
  const powerMatch = /Poder \(⚔\):\s*([\d.,]+)/i.exec(text);
  const zMoveMatch = /Z-Move:\s*([^\n]*)/i.exec(text);
  return {
    level,
    stats: stats as Record<Stat, number>,
    baseStats: baseStats as Record<Stat, number>,
    name,
    dexNumber: dexMatch ? Number(dexMatch[1]) : null,
    types: typesMatch ? typesMatch[1].split('/').map((type) => type.trim()).filter(Boolean) : [],
    shiny: /Shiny:\s*sim/i.test(text),
    potency: potencyMatch ? Number(potencyMatch[1]) : null,
    power: powerMatch ? parseNumber(powerMatch[1]) : null,
    zMove: zMoveMatch ? !/^\s*(nenhum|não|nao)\b/i.test(zMoveMatch[1]) : false,
    aoe: /TM AoE:\s*sim/i.test(text),
  };
};

export const parseCard = (card: Card): Pokemon | null => (card.text.trim() ? parseFicha(card.text) : null);

export const cardStatus = (card: Card): CardStatus => {
  if (!card.text.trim()) return { ok: false, text: 'Aguardando a ficha.' };
  const pokemon = parseFicha(card.text);
  if (!pokemon) return { ok: false, text: 'Não achei o nível e os 6 stats. Cole a ficha inteira.' };
  const tag = card.tag.trim();
  const shiny = pokemon.shiny ? ' ✨' : '';
  const tagText = tag ? ` (${tag})` : '';
  return { ok: true, text: `${pokemon.name}${shiny}${tagText} · Nv ${formatNumber(pokemon.level)}` };
};

// ---------- Comparação ----------

const statRecord = <Value>(build: (stat: CombatStat) => Value): Record<CombatStat, Value> =>
  Object.fromEntries(COMBAT_STATS.map((stat) => [stat, build(stat)])) as Record<CombatStat, Value>;

// stat = (base + 2 × IV) × nível/100 × qualidade^expoente × multiplicador: o stat é proporcional ao nível,
// então escalo o stat da ficha pelo nível com que o pokemon luta.
export const compare = (cards: Card[], arena: Arena, levelMode: LevelMode, targetLevel: number): Comparison => {
  const entries = cards.flatMap((card, index): Entry[] => {
    const pokemon = parseCard(card);
    if (!pokemon) return [];
    const shownLevel = levelMode === 'igual' ? targetLevel : pokemon.level;
    const effectiveLevel = arenaLevel(arena, shownLevel);
    const scaled = statRecord((stat) => (pokemon.stats[stat] * effectiveLevel) / pokemon.level);
    const sum = COMBAT_STATS.reduce((total, stat) => total + scaled[stat], 0);
    const sumAt100 = COMBAT_STATS.reduce((total, stat) => total + (pokemon.stats[stat] / pokemon.level) * 100, 0);
    return [{
      pokemon: { ...pokemon, tag: card.tag.trim(), number: index + 1 },
      shownLevel,
      effectiveLevel,
      scaled,
      sum,
      sumAt100,
    }];
  });
  const bestIndex = entries.reduce(
    (best, entry, index) => (entry.sum > entries[best].sum ? index : best),
    0,
  );
  return { entries, bestIndex };
};

// Ordem do ranking: maior poder total primeiro; em empate, mantém a ordem das fichas.
const rankOrder = (entries: Entry[]): { entry: Entry; index: number }[] =>
  entries
    .map((entry, index) => ({ entry, index }))
    .sort((first, other) => other.entry.sum - first.entry.sum);

const positionOf = (entries: Entry[], entry: Entry): number =>
  entries.filter((other) => other.sum > entry.sum).length + 1;

const behind = (value: number, reference: number): number | null =>
  value >= reference ? null : (1 - value / reference) * 100;

export const topByStat = (entries: Entry[]): Record<CombatStat, number> =>
  statRecord((stat) => Math.max(...entries.map((entry) => entry.scaled[stat])));

export const statsLed = (entry: Entry, entries: Entry[]): CombatStat[] => {
  if (entries.length < 2) return [];
  const top = topByStat(entries);
  return COMBAT_STATS.filter((stat) => entry.scaled[stat] >= top[stat]);
};

export const buildVerdict = (entries: Entry[], bestIndex: number): Verdict | null => {
  if (entries.length < 2) return null;
  const best = entries[bestIndex];
  const second = rankOrder(entries).filter((item) => item.index !== bestIndex)[0].entry;
  const gap = (best.sum / second.sum - 1) * 100;
  return { best, second, gap, tie: gap < TIE_GAP };
};

export const buildRanking = (entries: Entry[], bestIndex: number, arena: Arena): RankingItem[] => {
  const bestSum = entries[bestIndex].sum;
  return rankOrder(entries).map(({ entry, index }) => {
    const isBest = index === bestIndex;
    const needsLevel = !isBest && entry.sum < bestSum;
    // Nível com que ele precisaria lutar para empatar; depois, o nível real que luta assim nesta arena.
    const requiredFightingLevel = (bestSum * 100) / entry.sumAt100;
    const levelToMatch = needsLevel ? realLevelFor(arena, requiredFightingLevel) : null;
    const compressed = Math.round(entry.effectiveLevel) !== Math.round(entry.shownLevel);
    return {
      entry,
      position: positionOf(entries, entry),
      isBest,
      percentOfBest: (entry.sum / bestSum) * 100,
      behindPercent: isBest ? null : behind(entry.sum, bestSum),
      levelToMatch,
      matchUnreachable: needsLevel && levelToMatch === null,
      countsAs: compressed ? entry.effectiveLevel : null,
      leads: statsLed(entry, entries),
    };
  });
};

export const buildRows = (entries: Entry[], bestIndex: number): Row[] => {
  const top = topByStat(entries);
  const bestSum = entries[bestIndex].sum;
  const cell = (value: number, reference: number): StatCell => ({
    value,
    isTop: value >= reference,
    behindPercent: behind(value, reference),
  });
  return rankOrder(entries).map(({ entry, index }) => ({
    entry,
    position: positionOf(entries, entry),
    isBest: index === bestIndex,
    cells: statRecord((stat) => cell(entry.scaled[stat], top[stat])),
    total: cell(entry.sum, bestSum),
  }));
};
