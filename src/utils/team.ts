import type {
  AddResult, Advice, Arena, Pokemon, Range, Role, RoleCounts, RosterEntry, Stat, TeamCandidate, TeamMember, TeamPlan,
} from './types';
import { COMBAT_STATS, arenaLevel, formatNumber, parseFicha } from './utils';

// ---------- Constantes ----------

export const TEAM_SIZE = 5;
export const HUNT_TEAM_SIZE = 1; // na hunt só o pokemon ativo luta
export const DEFAULT_BAND_SIZE = 5; // estimativa: a wiki não diz quantos selvagens tem um bando
export const MAX_BAND_SIZE = 30;
export const ROLES: Role[] = ['tank', 'bruiser', 'carry'];
export const MAX_SEARCH_LEVEL = 10_000_000;
export const OUTLAND_FIRST_DEX = 2001; // variantes de Outland: #2001 em diante
export const SPRITE_BASE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

export const ROLE_LABELS: Record<Role, string> = {
  tank: 'Tank',
  bruiser: 'Bruiser',
  carry: 'Carry',
};

export const FREE_SLOT_LABEL = 'Livre';

export const DEFAULT_ROLE_COUNTS: RoleCounts = { tank: 1, bruiser: 2, carry: 2 };
export const STRONGEST_ROLE_COUNTS: RoleCounts = { tank: 0, bruiser: 0, carry: 0 };

// ---------- Composição ----------

export const usedSlots = (counts: RoleCounts): number => ROLES.reduce((total, role) => total + counts[role], 0);

export const freeSlots = (counts: RoleCounts, teamSize = TEAM_SIZE): number => teamSize - usedSlots(counts);

export const clampBandSize = (value: number): number =>
  Number.isFinite(value) ? Math.max(1, Math.min(Math.floor(value), MAX_BAND_SIZE)) : DEFAULT_BAND_SIZE;

type TeamShape = {
  counts: RoleCounts;
  size: number;
};

// Na hunt o "time" é um só, o melhor; nas outras arenas, 5 pela composição.
export const teamShape = (arena: Arena, counts: RoleCounts): TeamShape =>
  arena === 'hunt' ? { counts: STRONGEST_ROLE_COUNTS, size: HUNT_TEAM_SIZE } : { counts, size: TEAM_SIZE };

// Muda a quantidade de uma função sem deixar o total passar de 5.
export const setRoleCount = (counts: RoleCounts, role: Role, value: number): RoleCounts => {
  const others = usedSlots(counts) - counts[role];
  const clamped = Math.max(0, Math.min(Math.floor(value), TEAM_SIZE - others));
  return { ...counts, [role]: clamped };
};

// ---------- Alcance e função ----------

// Wiki (PvP Ranqueado): folga = SP.ATK − o maior entre ATK e HP, pelos stats base da espécie.
export const rangeOf = (baseStats: Record<Stat, number>): Range => {
  const slack = baseStats['SP.ATK'] - Math.max(baseStats.ATK, baseStats.HP);
  if (slack <= 0) return 0;
  if (slack < 25) return 2;
  if (slack < 50) return 3;
  return 4;
};

export const rangeLabel = (range: Range): string => (range === 0 ? '🗡️ corpo a corpo' : `${range}🏹`);

// Sugestão: à distância é Carry; corpo a corpo é Tank se defende mais do que bate, senão Bruiser.
export const suggestRole = (pokemon: Pokemon): Role => {
  if (rangeOf(pokemon.baseStats) > 0) return 'carry';
  const { stats } = pokemon;
  const defense = (stats.HP + stats.DEF + stats['SP.DEF']) / 3;
  const attack = Math.max(stats.ATK, stats['SP.ATK']);
  return defense > attack ? 'tank' : 'bruiser';
};

// ---------- Poder ----------

const combatSum = (pokemon: Pokemon): number => COMBAT_STATS.reduce((total, stat) => total + pokemon.stats[stat], 0);

// ⚔ = nível × 10 × score (wiki): escala com o nível, então vale pela régua da arena.
// Sem ⚔ na ficha, usa a soma dos stats de combate.
export const powerAt = (pokemon: Pokemon, level: number, arena: Arena): number => {
  const reference = pokemon.power ?? combatSum(pokemon);
  return (reference * arenaLevel(arena, level)) / pokemon.level;
};

// Wiki (Showdown): não entram shiny, P5, variante de Outland, nem quem tem Z-Move ou TM AoE.
export const showdownBlockers = (pokemon: Pokemon, entry: RosterEntry): string[] => [
  ...(pokemon.shiny ? ['shiny'] : []),
  ...(pokemon.potency === 5 ? ['P5'] : []),
  ...(pokemon.dexNumber !== null && pokemon.dexNumber >= OUTLAND_FIRST_DEX ? ['variante de Outland'] : []),
  ...(entry.zMove ? ['Z-Move'] : []),
  ...(entry.aoe ? ['TM AoE'] : []),
];

// Explica por que um pokemon ocupa a vaga de outra função.
export const outOfRoleText = (member: TeamMember): string => {
  if (member.slot === 'livre') return '';
  const slot = ROLE_LABELS[member.slot];
  const own = ROLE_LABELS[member.candidate.role];
  return `Fora da função: não sobrou nenhum ${slot} na lista, então a vaga de ${slot} ficou com o mais forte que sobrou, um ${own}.`;
};

// Sprite em pixel art do PokeAPI pelo número da Pokédex. Variante de Outland não tem sprite lá.
export const spriteUrl = (dexNumber: number | null, shiny: boolean): string | null => {
  if (dexNumber === null || dexNumber < 1 || dexNumber >= OUTLAND_FIRST_DEX) return null;
  return `${SPRITE_BASE_URL}/${shiny ? 'shiny/' : ''}${dexNumber}.png`;
};

// Na hunt o AoE acerta o bando inteiro de uma vez (wiki: "o golpe em área limpa um bando"),
// então o ⚔ conta multiplicado pelo tamanho do bando. Fora da hunt, vale só o ⚔.
export const huntScore = (power: number, aoe: boolean, bandSize: number): number => (aoe ? power * bandSize : power);

// Conta exibida quando o AoE multiplica o ⚔ na hunt; null quando a pontuação é o próprio ⚔.
export const huntScoreDetail = (candidate: TeamCandidate, arena: Arena, bandSize: number): string | null => {
  if (arena !== 'hunt' || !candidate.entry.aoe) return null;
  return `⚔ ${formatNumber(candidate.power)} × ${bandSize} do bando (AoE) = ${formatNumber(candidate.score)}`;
};

export const makeCandidate = (
  entry: RosterEntry,
  arena: Arena,
  level = entry.level,
  bandSize = DEFAULT_BAND_SIZE,
): TeamCandidate | null => {
  const pokemon = parseFicha(entry.text);
  if (!pokemon) return null;
  const power = powerAt(pokemon, level, arena);
  return {
    entry,
    pokemon,
    level,
    role: entry.role ?? suggestRole(pokemon),
    range: rangeOf(pokemon.baseStats),
    power,
    score: arena === 'hunt' ? huntScore(power, entry.aoe, bandSize) : power,
    blockers: arena === 'showdown' ? showdownBlockers(pokemon, entry) : [],
  };
};

// Maior pontuação primeiro; no empate, Z-Move e depois AoE desempatam.
export const compareCandidates = (first: TeamCandidate, other: TeamCandidate): number =>
  other.score - first.score
  || Number(other.entry.zMove) - Number(first.entry.zMove)
  || Number(other.entry.aoe) - Number(first.entry.aoe);

// ---------- Montagem ----------

export const buildTeam = (candidates: TeamCandidate[], counts: RoleCounts, teamSize = TEAM_SIZE): TeamMember[] => {
  const pool = candidates.filter((candidate) => candidate.blockers.length === 0).sort(compareCandidates);
  const used = new Set<string>();
  const take = (accepts: (candidate: TeamCandidate) => boolean): TeamCandidate | undefined => {
    const found = pool.find((candidate) => !used.has(candidate.entry.id) && accepts(candidate));
    if (found) used.add(found.entry.id);
    return found;
  };

  const members: TeamMember[] = [];
  const missingRoles: Role[] = [];
  ROLES.forEach((role) => {
    for (let slot = 0; slot < counts[role]; slot += 1) {
      const candidate = take((option) => option.role === role);
      if (candidate) members.push({ candidate, slot: role, outOfRole: false });
      else missingRoles.push(role);
    }
  });
  for (let slot = 0; slot < freeSlots(counts, teamSize); slot += 1) {
    const candidate = take(() => true);
    if (candidate) members.push({ candidate, slot: 'livre', outOfRole: false });
  }
  // Vaga de função sem candidato: vai para o mais forte que sobrou.
  missingRoles.forEach((role) => {
    const candidate = take(() => true);
    if (candidate) members.push({ candidate, slot: role, outOfRole: true });
  });
  return members;
};

const teamIds = (team: TeamMember[]): Set<string> => new Set(team.map((member) => member.candidate.entry.id));

// Menor nível em que o pokemon entra no time, e quem sai para ele entrar.
export const adviseCandidate = (
  candidates: TeamCandidate[],
  target: TeamCandidate,
  counts: RoleCounts,
  arena: Arena,
  bandSize = DEFAULT_BAND_SIZE,
): Advice => {
  if (target.blockers.length > 0) return { kind: 'blocked', reasons: target.blockers };
  const shape = teamShape(arena, counts);
  const currentTeam = buildTeam(candidates, shape.counts, shape.size);
  if (teamIds(currentTeam).has(target.entry.id)) return { kind: 'inTeam' };

  const teamAt = (level: number): TeamMember[] | null => {
    const raised = makeCandidate(target.entry, arena, level, bandSize);
    if (!raised) return null;
    const pool = candidates.map((candidate) => (candidate === target ? raised : candidate));
    return buildTeam(pool, shape.counts, shape.size);
  };
  const entersAt = (level: number): boolean => teamIds(teamAt(level) ?? []).has(target.entry.id);

  if (!entersAt(MAX_SEARCH_LEVEL)) return { kind: 'never' };
  let low = target.level; // não entra
  let high = MAX_SEARCH_LEVEL; // entra
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (entersAt(middle)) high = middle;
    else low = middle;
  }
  const newIds = teamIds(teamAt(high) ?? []);
  const replaces = currentTeam
    .map((member) => member.candidate)
    .filter((candidate) => !newIds.has(candidate.entry.id));
  return { kind: 'enters', level: high, replaces };
};

export const buildTeamPlan = (
  roster: RosterEntry[],
  counts: RoleCounts,
  arena: Arena,
  bandSize = DEFAULT_BAND_SIZE,
): TeamPlan => {
  const candidates: TeamCandidate[] = [];
  const invalidIds: string[] = [];
  roster.forEach((entry) => {
    const candidate = makeCandidate(entry, arena, entry.level, bandSize);
    if (candidate) candidates.push(candidate);
    else invalidIds.push(entry.id);
  });
  const advice = Object.fromEntries(candidates.map((candidate) => [
    candidate.entry.id,
    adviseCandidate(candidates, candidate, counts, arena, bandSize),
  ]));
  const shape = teamShape(arena, counts);
  return { candidates, team: buildTeam(candidates, shape.counts, shape.size), advice, invalidIds };
};

// ---------- Textos ----------

export const candidateLabel = (candidate: TeamCandidate): string => {
  const { pokemon, entry } = candidate;
  const shiny = pokemon.shiny ? ' ✨' : '';
  return `${pokemon.name}${shiny}${entry.tag ? ` (${entry.tag})` : ''}`;
};

const joinNames = (labels: string[]): string =>
  labels.length <= 1 ? labels.join('') : `${labels.slice(0, -1).join(', ')} e ${labels[labels.length - 1]}`;

export const adviceText = (advice: Advice, candidate: TeamCandidate, arena: Arena): string => {
  if (arena === 'hunt' && advice.kind === 'inTeam') return 'Melhor para a hunt.';
  if (arena === 'hunt' && advice.kind === 'enters') {
    const names = joinNames(advice.replaces.map(candidateLabel));
    return `Precisa de Nv ${formatNumber(advice.level)} para virar o melhor da hunt, no lugar de ${names}.`;
  }
  if (advice.kind === 'inTeam') return 'No time.';
  if (advice.kind === 'blocked') return `Não pode lutar no Showdown: ${advice.reasons.join(', ')}.`;
  if (advice.kind === 'never') {
    return arena === 'showdown'
      ? 'Não entra no time, nem no teto do nível 150 do Showdown.'
      : `A composição não tem vaga para ${ROLE_LABELS[candidate.role]}: não entra em nenhum nível.`;
  }
  const names = joinNames(advice.replaces.map(candidateLabel));
  return `Precisa de Nv ${formatNumber(advice.level)} para entrar no lugar de ${names}.`;
};

// ---------- Lista ----------

export const createRosterEntry = (
  text: string,
  tag: string,
  roster: RosterEntry[],
  makeId: () => string = () => crypto.randomUUID(),
): AddResult => {
  const cleanText = text.trim();
  const pokemon = parseFicha(cleanText);
  if (!pokemon) return { ok: false, message: 'Não achei o nível e os 6 stats. Cole a ficha inteira.' };
  if (roster.some((entry) => entry.text === cleanText)) return { ok: false, message: 'Essa ficha já está na lista.' };
  return {
    ok: true,
    entry: {
      id: makeId(),
      text: cleanText,
      tag: tag.trim(),
      level: pokemon.level,
      zMove: pokemon.zMove,
      aoe: pokemon.aoe,
      role: null,
    },
  };
};

export const updateRosterEntry = (roster: RosterEntry[], id: string, patch: Partial<RosterEntry>): RosterEntry[] =>
  roster.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry));

export const removeRosterEntry = (roster: RosterEntry[], id: string): RosterEntry[] =>
  roster.filter((entry) => entry.id !== id);

// Desfazer a remoção: devolve o pokemon à posição em que estava (ou ao fim, se a lista encolheu).
export const restoreRosterEntry = (roster: RosterEntry[], entry: RosterEntry, index: number): RosterEntry[] => {
  if (roster.some((item) => item.id === entry.id)) return roster;
  const position = Math.max(0, Math.min(index, roster.length));
  return [...roster.slice(0, position), entry, ...roster.slice(position)];
};
