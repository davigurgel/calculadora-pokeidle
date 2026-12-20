import type { TFunction } from 'i18next';
import { rangeLabel } from './team';
import type { Arena, Pokemon, TeamCandidate } from './types';
import { arenaLevel } from './utils';

// ---------- O tabuleiro (wiki, PvP Ranqueado → O tabuleiro) ----------

// A sua metade tem 30 casas em 5 fileiras, da frente (colada na Poke Ball) para o fundo:
// a da frente com 6 casas, duas largas com 8 e o corredor da entrada com 4 + 4.
// As colunas contam de 0 a 7, da esquerda para a direita; cada fileira diz a primeira e a última coluna.
export const BOARD_COLUMNS = 8;
export const BOARD_ROWS = [
  { first: 1, last: 6 },
  { first: 0, last: 7 },
  { first: 0, last: 7 },
  { first: 2, last: 5 },
  { first: 2, last: 5 },
] as const;

// Onde o tabuleiro vale: todo duelo de tabuleiro. A Guerra é um pokemon por membro, e a hunt não tem tabuleiro.
export const BOARD_ARENAS: Arena[] = ['pvp', 'showdown'];

// Outro corpo a corpo divide a frente com o tanque se aguentar ao menos isso do que ele aguenta;
// abaixo disso ele é frágil, e vai para trás do tanque.
export const FRONT_BULK_SHARE = 0.75;

export type BoardCell = {
  row: number;
  column: number;
};

export type PlacementReason = 'anchor' | 'front' | 'flank' | 'ranged';

export type Placement = BoardCell & {
  candidate: TeamCandidate;
  reason: PlacementReason;
  guard: TeamCandidate | null; // quem fica na frente dele e puxa o inimigo
};

export type PositionWarning = 'noFrontline';

export type PositionPlan = {
  placements: Placement[];
  warnings: PositionWarning[];
};

export const isBoardArena = (arena: Arena): boolean => BOARD_ARENAS.includes(arena);

export const isOnBoard = ({ row, column }: BoardCell): boolean => {
  const bounds = BOARD_ROWS[row];
  return bounds !== undefined && column >= bounds.first && column <= bounds.last;
};

// Do centro para as pontas: quem vai no centro fica perto de mais inimigos.
export const CENTER_OUT_COLUMNS = [3, 4, 2, 5, 1, 6, 0, 7];

// ---------- Quanto aguenta e quanto bate ----------

// Os stats crescem com o nível, então valem pela régua da arena (como o ⚔).
const scaledStat = (pokemon: Pokemon, level: number, arena: Arena, stat: keyof Pokemon['stats']): number =>
  (pokemon.stats[stat] * arenaLevel(arena, level)) / pokemon.level;

// O dano é proporcional a ataque ÷ defesa (wiki, Combate → O dano): para cair, ele precisa tomar
// golpes na proporção de HP × defesa. Os golpes podem ser físicos ou especiais, então vale a média.
export const bulkOf = (candidate: TeamCandidate, arena: Arena): number => {
  const { pokemon, level } = candidate;
  const defense = (scaledStat(pokemon, level, arena, 'DEF') + scaledStat(pokemon, level, arena, 'SP.DEF')) / 2;
  return scaledStat(pokemon, level, arena, 'HP') * defense;
};

// ---------- Onde cada um vai ----------

const sameCell = (first: BoardCell, other: BoardCell): boolean =>
  first.row === other.row && first.column === other.column;

const freeCell = (cell: BoardCell, taken: BoardCell[]): boolean =>
  isOnBoard(cell) && !taken.some((item) => sameCell(item, cell));

// A primeira casa livre da fileira, do centro para as pontas; se ela estiver cheia, a seguinte para o fundo.
const firstFreeFrom = (row: number, taken: BoardCell[]): BoardCell | null => {
  for (let current = row; current < BOARD_ROWS.length; current += 1) {
    const column = CENTER_OUT_COLUMNS.find((item) => freeCell({ row: current, column: item }, taken));
    if (column !== undefined) return { row: current, column };
  }
  for (let current = row - 1; current >= 0; current -= 1) {
    const column = CENTER_OUT_COLUMNS.find((item) => freeCell({ row: current, column: item }, taken));
    if (column !== undefined) return { row: current, column };
  }
  return null;
};

// O frágil vai na diagonal de trás de alguém da frente: o inimigo encosta primeiro no da frente,
// e ele entra na briga a uma casa, pelo lado.
const besideGuard = (guards: Placement[], taken: BoardCell[]): { cell: BoardCell; guard: Placement } | null => {
  for (const guard of guards) {
    const options = [guard.column - 1, guard.column + 1, guard.column].map((column) => ({ row: guard.row + 1, column }));
    const cell = options.find((option) => freeCell(option, taken));
    if (cell) return { cell, guard };
  }
  return null;
};

// Wiki: o alvo é o inimigo mais perto em casas, então quem está mais à frente apanha primeiro.
// Na frente fica quem mais aguenta; o corpo a corpo frágil fica atrás dele; o atirador fica na
// fileira de onde o alcance dele chega à frente do inimigo (2 → 2ª fileira, 3 → 3ª, 4 → 4ª).
export const planPositions = (team: TeamCandidate[], arena: Arena): PositionPlan => {
  const bulk = new Map(team.map((candidate) => [candidate.entry.id, bulkOf(candidate, arena)]));
  const byBulk = (first: TeamCandidate, other: TeamCandidate) =>
    (bulk.get(other.entry.id) ?? 0) - (bulk.get(first.entry.id) ?? 0);
  const melee = team.filter((candidate) => candidate.range === 0).sort(byBulk);
  const ranged = team.filter((candidate) => candidate.range > 0).sort(byBulk);
  const placements: Placement[] = [];
  const place = (candidate: TeamCandidate, cell: BoardCell, reason: PlacementReason, guard: TeamCandidate | null) =>
    placements.push({ ...cell, candidate, reason, guard });

  const anchor = melee[0];
  const anchorBulk = anchor ? bulk.get(anchor.entry.id) ?? 0 : 0;
  const frontline = melee.filter((candidate, index) =>
    index === 0 || (bulk.get(candidate.entry.id) ?? 0) >= anchorBulk * FRONT_BULK_SHARE);
  const fragile = melee.filter((candidate) => !frontline.includes(candidate));

  frontline.forEach((candidate, index) => {
    const cell = firstFreeFrom(0, placements);
    if (cell) place(candidate, cell, index === 0 ? 'anchor' : 'front', index === 0 ? null : anchor);
  });
  fragile.forEach((candidate) => {
    const guards = placements.filter((placement) => placement.row === 0);
    const spot = besideGuard(guards, placements);
    if (spot) place(candidate, spot.cell, 'flank', spot.guard.candidate);
    else {
      const cell = firstFreeFrom(1, placements);
      if (cell) place(candidate, cell, 'flank', anchor ?? null);
    }
  });
  ranged.forEach((candidate) => {
    const cell = firstFreeFrom(candidate.range - 1, placements);
    if (!cell) return;
    // Quem protege é o mais à frente na coluna dele ou numa vizinha; sem ninguém ali, o tanque.
    const ahead = placements
      .filter((placement) => placement.row < cell.row && Math.abs(placement.column - cell.column) <= 1)
      .sort((first, other) => first.row - other.row);
    place(candidate, cell, 'ranged', ahead[0]?.candidate ?? anchor ?? null);
  });

  return { placements, warnings: melee.length === 0 && team.length > 0 ? ['noFrontline'] : [] };
};

// ---------- Textos ----------

const nameOf = (candidate: TeamCandidate): string => candidate.pokemon.name;

// "Gengar - 4ª fileira: alcance de 4🏹 chega à frente do inimigo sem sair do fundo, atrás do Rhyperior."
export const placementText = (placement: Placement, translate: TFunction): string => {
  const { candidate, guard, reason, row } = placement;
  const values = {
    row: row + 1,
    guard: guard ? nameOf(guard) : '',
    range: rangeLabel(candidate.range, translate),
  };
  if (reason === 'ranged' && !guard) return translate('team.positioning.reasons.rangedAlone', values);
  return translate(`team.positioning.reasons.${reason}`, values);
};
