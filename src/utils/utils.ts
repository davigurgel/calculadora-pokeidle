import type { TFunction } from 'i18next';
import type {
  Arena, Card, CardStatus, CompareState, CombatStat, Comparison, Entry, LevelMode, Pokemon, RankingItem, Row, Stat, StatCell, TabId, Verdict,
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

// Os nomes de cada arena ficam nos textos traduzidos (arenas.<id>).
export const ARENA_IDS: Arena[] = ['hunt', 'pvp', 'guerra', 'showdown'];

export const LEVEL_MODE_IDS: LevelMode[] = ['ficha', 'igual'];

export const emptyCard = (): Card => ({ text: '', tag: '' });

export const INITIAL_CARD_COUNT = 3;

export const initialCompareState = (): CompareState => ({
  cards: Array.from({ length: INITIAL_CARD_COUNT }, emptyCard),
  arena: 'pvp',
  levelMode: 'ficha',
  levelInput: '1000',
});

// Só há o que limpar quando algo saiu do estado inicial.
export const isInitialCompareState = (state: CompareState): boolean => {
  const initial = initialCompareState();
  return state.arena === initial.arena
    && state.levelMode === initial.levelMode
    && state.levelInput === initial.levelInput
    && state.cards.length === initial.cards.length
    && state.cards.every((card) => !card.text && !card.tag);
};

export const TOAST_DURATION_MS = 8000; // tempo do aviso com "Desfazer" na tela

// ---------- Abas ----------

export const TAB_IDS: TabId[] = ['comparar', 'xp', 'time', 'mercado'];

export const tabFromHash = (hash: string): TabId => {
  const id = hash.replace(/^#/, '');
  return TAB_IDS.find((tabId) => tabId === id) ?? 'comparar';
};

// ---------- Formatação ----------

// O idioma decide o separador: 1.273 em pt-BR e es-ES, 1,273 em en-US.
export const formatNumber = (value: number, locale: string): string => Math.round(value).toLocaleString(locale);

export const formatPercent = (value: number, locale: string, digits = 0): string =>
  value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });

// Diferenças pequenas ganham uma casa decimal para não aparecerem como "0%".
export const formatDifference = (value: number, locale: string): string => formatPercent(value, locale, value < 10 ? 1 : 0);

const parseNumber = (text: string): number => parseInt(text.replace(/[^\d]/g, ''), 10);

// ---------- Nota da Calculadora ----------

// A ficha escreve a nota com ponto decimal (6.647) em qualquer idioma; aqui ela sai como o idioma escreve.
export const formatGrade = (grade: number, locale: string): string =>
  grade.toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });

// Wiki (Calculadora): dez faixas, uma por ponto de nota; nota bem no limite fica na faixa de baixo.
export const GRADE_BANDS = 10;
export const gradeBand = (grade: number): number =>
  Math.min(GRADE_BANDS - 1, Math.max(0, Math.ceil(grade) - 1));

// Cores das faixas do jogo, da pior para a melhor: cinza, verde, azul, roxo e dourado.
// Potência, qualidade e IV usam as mesmas cinco.
export const TIERS = 5;

const tierColor = (tier: number): string => `var(--tier-${Math.min(TIERS, Math.max(1, tier))})`;

// Onde começa cada cor depois do cinza: verde, azul, roxo e dourado. Deduzido de mais de 90 selos do Mercado
// do jogo (21/12/2026).
// Qualidade em degraus de 0,2: 1,094 cinza, 1,129 verde, 1,499 azul, 1,509 roxo, 1,599 roxo, 1,700 dourado.
export const QUALITY_CUTS = [1.1, 1.3, 1.5, 1.7];
// IV somado: 94 cinza e 102 verde, 136 verde e 137 azul, 163 azul e 166 roxo, 182 roxo e 184 dourado. O 183 não
// apareceu em nenhum selo; fica roxo, como o 182.
export const IV_TOTAL_CUTS = [99, 137, 165, 184];

// Folga pequena para que um valor bem no corte (1,7) não caia na faixa de baixo por arredondamento.
const TIER_EPSILON = 1e-9;

// Em que faixa (1 a 5) um valor cai: quantos cortes ele já passou, mais um.
export const cutTier = (value: number, cuts: number[]): number =>
  1 + cuts.filter((cut) => value + TIER_EPSILON >= cut).length;

// P1 cinza, P2 verde, P3 azul, P4 roxo e P5 dourado.
export const potencyColor = (potency: number): string => tierColor(Math.round(potency));

// Qualidade: cinza, verde a partir de 1,1, azul de 1,3, roxo de 1,5 e dourado de 1,7.
export const qualityColor = (quality: number): string => tierColor(cutTier(quality, QUALITY_CUTS));

// IV somado: cinza, verde a partir de 99, azul de 137, roxo de 165 e dourado de 184.
export const ivTotalColor = (total: number): string => tierColor(cutTier(total, IV_TOTAL_CUTS));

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

// A ficha sai no idioma do jogo: os rótulos valem em português, inglês e espanhol
// ("Nível:" / "Level:" / "Nivel:"); os números saem sempre no padrão americano (1,276).
// O "í" de "sí" não conta como letra para o \b do JavaScript, por isso o lookahead.
const YES = '(?:sim|yes|s[ií])(?![\\p{L}\\d])';

export const parseFicha = (text: string): Pokemon | null => {
  const levelMatch = /(?:N[ií]vel|Level):\s*([\d.,]+)/i.exec(text);
  if (!levelMatch) return null;
  const level = parseNumber(levelMatch[1]);
  const stats: Partial<Record<Stat, number>> = {};
  const baseStats: Partial<Record<Stat, number>> = {};
  const ivs: Partial<Record<Stat, number>> = {};
  // Linha da tabela: | Stat | Base da espécie | IV | Stat atual |. A ficha de pokemon refinado traz
  // a coluna Refino ("+1" ou "0") depois da base; ela já entra no stat atual, e só a soma é guardada.
  const statPattern = /\|\s*(HP|ATK|DEF|SP\.ATK|SP\.DEF|SPD)\s*\|\s*(\d+)\s*\|(?:\s*([+-]?\d+)\s*\|)?\s*(\d+)\s*\|\s*([\d.,]+)\s*\|/g;
  let statMatch: RegExpExecArray | null;
  let refineTotal: number | null = null;
  while ((statMatch = statPattern.exec(text))) {
    if (isStat(statMatch[1])) {
      baseStats[statMatch[1]] = parseNumber(statMatch[2]);
      if (statMatch[3] !== undefined) refineTotal = (refineTotal ?? 0) + Number(statMatch[3]);
      ivs[statMatch[1]] = Number(statMatch[4]);
      stats[statMatch[1]] = parseNumber(statMatch[5]);
    }
  }
  if (!level || ALL_STATS.some((stat) => !(stat in stats))) return null;
  const speciesLine = (/(?:Esp[eé]cie|Species):\s*([^\n]*)/i.exec(text)?.[1] ?? '').trim();
  const name = /^[^(—\n]+/.exec(speciesLine)?.[0].trim() || 'Pokemon';
  const dexMatch = /\(#(\d+)\)/.exec(speciesLine);
  const typesMatch = /—\s*(.+)$/.exec(speciesLine);
  const potencyMatch = /(?:Pot[eê]ncia|Potency):\s*P(\d)/i.exec(text);
  const powerMatch = /(?:Poder|Power) \(⚔\):\s*([\d.,]+)/i.exec(text);
  const gradeMatch = /(?:Nota da Calculadora|Calculator Score|Nota de la Calculadora):\s*(\d+(?:\.\d+)?)/i.exec(text);
  const zMoveMatch = /Z-Move:\s*([^\n]*)/i.exec(text);
  // "Qualidade: 1.302 (melhor que 74% dos nascimentos)", "Quality: 1.461 (better than 90% of births)".
  const qualityMatch = /(?:Qualidade|Quality|Calidad):\s*(\d+(?:\.\d+)?)(?:\s*\((?:melhor que|better than|mejor que(?: el)?)\s*(\d+)%)?/i.exec(text);
  // "IV somado: 139 de 192", "Total IV: 127 of 192", "IV total: 127 de 192".
  const ivTotalMatch = /(?:IV somado|Total IV|IV total):\s*(\d+)(?:\s*(?:de|of)\s*(\d+))?/i.exec(text);
  return {
    level,
    stats: stats as Record<Stat, number>,
    baseStats: baseStats as Record<Stat, number>,
    name,
    dexNumber: dexMatch ? Number(dexMatch[1]) : null,
    types: typesMatch ? typesMatch[1].split('/').map((type) => type.trim()).filter(Boolean) : [],
    shiny: new RegExp(`Shiny:\\s*${YES}`, 'iu').test(text),
    potency: potencyMatch ? Number(potencyMatch[1]) : null,
    power: powerMatch ? parseNumber(powerMatch[1]) : null,
    grade: gradeMatch ? Number(gradeMatch[1]) : null,
    zMove: zMoveMatch ? !/^\s*(nenhum|n[ãa]o|none|no|ninguno)\b/i.test(zMoveMatch[1]) : false,
    aoe: new RegExp(`(?:TM AoE|AoE TM):\\s*${YES}`, 'iu').test(text),
    quality: qualityMatch ? Number(qualityMatch[1]) : null,
    qualityRank: qualityMatch?.[2] ? Number(qualityMatch[2]) : null,
    ivTotal: ivTotalMatch ? Number(ivTotalMatch[1]) : null,
    ivMax: ivTotalMatch?.[2] ? Number(ivTotalMatch[2]) : null,
    ivs: ALL_STATS.every((stat) => stat in ivs) ? ivs as Record<Stat, number> : null,
    refineTotal,
  };
};

export const parseCard = (card: Card): Pokemon | null => (card.text.trim() ? parseFicha(card.text) : null);

export const cardStatus = (card: Card, translate: TFunction): CardStatus => {
  if (!card.text.trim()) return { ok: false, text: translate('compare.status.waiting') };
  const pokemon = parseFicha(card.text);
  if (!pokemon) return { ok: false, text: translate('compare.status.invalid') };
  const tag = card.tag.trim();
  const shiny = pokemon.shiny ? ' ✨' : '';
  const tagText = tag ? ` (${tag})` : '';
  return { ok: true, text: `${pokemon.name}${shiny}${tagText} · ${translate('common.levelShort', { level: pokemon.level })}` };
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
