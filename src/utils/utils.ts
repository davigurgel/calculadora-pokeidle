import type {
  Card, CardStatus, CombatStat, Comparison, Entry, Mode, Pokemon, Row, Stat, StatDiff, Verdict,
} from './types';

// ---------- Constantes ----------

export const COMBAT_STATS: CombatStat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF'];
export const ALL_STATS: Stat[] = [...COMBAT_STATS, 'SPD'];
export const MAX_CARDS = 8;
export const PVP_CAP = 150;
export const PVP_EXPONENT = 0.45; // aproximação da tabela da wiki: 1.000 conta 352, 3.000 conta 578, 10.000 conta 993
export const TIE_GAP = 3; // diferença (%) abaixo da qual o veredito fala em quase empate

export const MODES: { value: Mode; label: string }[] = [
  { value: 'pvp', label: 'Nível da ficha, PvP (comprimido)' },
  { value: 'pve', label: 'Nível da ficha, hunt (cheio)' },
  { value: 'igual', label: 'Todos no mesmo nível' },
];

export const WHERE: Record<Mode, string> = {
  pvp: 'no PvP (nível comprimido)',
  pve: 'na hunt (nível cheio)',
  igual: 'no mesmo nível',
};

export const emptyCard = (): Card => ({ text: '', tag: '' });

// ---------- Formatação ----------

export const formatNumber = (value: number): string => Math.round(value).toLocaleString('pt-BR');

export const formatPercent = (value: number, digits = 0): string => value.toFixed(digits).replace('.', ',');

export const formatSigned = (value: number): string => `${value >= 0 ? '+' : ''}${formatNumber(value)}`;

const parseNumber = (text: string): number => parseInt(text.replace(/[^\d]/g, ''), 10);

// ---------- Nível do PvP ----------

export const pvpLevel = (level: number): number =>
  level <= PVP_CAP ? level : PVP_CAP * Math.pow(level / PVP_CAP, PVP_EXPONENT);

export const realLevelFromPvp = (pvp: number): number =>
  pvp <= PVP_CAP ? pvp : PVP_CAP * Math.pow(pvp / PVP_CAP, 1 / PVP_EXPONENT);

// ---------- Leitura da ficha ----------

const isStat = (value: string): value is Stat => (ALL_STATS as string[]).includes(value);

export const parseFicha = (text: string): Pokemon | null => {
  const levelMatch = /N[ií]vel:\s*([\d.,]+)/i.exec(text);
  if (!levelMatch) return null;
  const level = parseNumber(levelMatch[1]);
  const stats: Partial<Record<Stat, number>> = {};
  const statPattern = /\|\s*(HP|ATK|DEF|SP\.ATK|SP\.DEF|SPD)\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*([\d.,]+)\s*\|/g;
  let statMatch: RegExpExecArray | null;
  while ((statMatch = statPattern.exec(text))) {
    if (isStat(statMatch[1])) stats[statMatch[1]] = parseNumber(statMatch[2]);
  }
  if (!level || ALL_STATS.some((stat) => !(stat in stats))) return null;
  const speciesMatch = /Esp[eé]cie:\s*([^(\n]+)/i.exec(text);
  return {
    level,
    stats: stats as Record<Stat, number>,
    name: speciesMatch ? speciesMatch[1].trim() : 'Pokemon',
    shiny: /Shiny:\s*sim/i.test(text),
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

// Os stats são proporcionais ao nível, então escalo o stat da ficha pelo nível escolhido.
const effectiveLevelFor = (mode: Mode, cardLevel: number, targetLevel: number, compress: boolean): number => {
  if (mode === 'pvp') return pvpLevel(cardLevel);
  if (mode === 'pve') return cardLevel;
  return compress ? pvpLevel(targetLevel) : targetLevel;
};

export const compare = (cards: Card[], mode: Mode, targetLevel: number, compress: boolean): Comparison => {
  const usePvp = mode === 'pvp' || (mode === 'igual' && compress);
  const entries = cards.flatMap((card, index): Entry[] => {
    const pokemon = parseCard(card);
    if (!pokemon) return [];
    const shownLevel = mode === 'igual' ? targetLevel : pokemon.level;
    const effectiveLevel = effectiveLevelFor(mode, pokemon.level, targetLevel, compress);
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
  return { entries, bestIndex, usePvp };
};

export const buildVerdict = (entries: Entry[], bestIndex: number): Verdict | null => {
  if (entries.length < 2) return null;
  const best = entries[bestIndex];
  const second = entries
    .filter((_, index) => index !== bestIndex)
    .sort((first, other) => other.sum - first.sum)[0];
  const gap = (best.sum / second.sum - 1) * 100;
  const diffs: StatDiff[] = COMBAT_STATS.map((stat) => ({ stat, diff: best.scaled[stat] - second.scaled[stat] }));
  return {
    best,
    second,
    gap,
    tie: gap < TIE_GAP,
    win: diffs.filter((item) => item.diff > 0).sort((first, other) => other.diff - first.diff),
    lose: diffs.filter((item) => item.diff < 0).sort((first, other) => first.diff - other.diff),
  };
};

export const topByStat = (entries: Entry[]): Record<CombatStat, number> =>
  statRecord((stat) => Math.max(...entries.map((entry) => entry.scaled[stat])));

export const buildRows = (entries: Entry[], bestIndex: number, usePvp: boolean): Row[] => {
  const bestSum = entries[bestIndex].sum;
  const sortedSums = entries.map((entry) => entry.sum).sort((first, other) => other - first);
  const top = topByStat(entries);
  return entries.map((entry, index) => {
    const isBest = index === bestIndex;
    const requiredLevel = (bestSum * 100) / entry.sumAt100;
    const compressed = usePvp && Math.round(entry.effectiveLevel) !== Math.round(entry.shownLevel);
    return {
      entry,
      isBest,
      position: sortedSums.indexOf(entry.sum) + 1,
      countsAs: compressed ? entry.effectiveLevel : null,
      isTop: statRecord((stat) => entry.scaled[stat] >= top[stat]),
      diffPercent: isBest ? null : (entry.sum / bestSum - 1) * 100,
      levelToMatch: isBest ? null : usePvp ? realLevelFromPvp(requiredLevel) : requiredLevel,
    };
  });
};
