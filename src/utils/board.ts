import type { TFunction } from 'i18next';
import { FRONT_BULK_SHARE, bulkOf, isOnBoard } from './positioning';
import type { BoardCell, PositionPlan } from './positioning';
import { rangeLabel } from './team';
import type { Arena, TeamCandidate } from './types';

// ---------- Montagem livre no tabuleiro ----------

// Onde cada pokemon está: o id da entrada da lista aponta para a casa. Quem não está aqui fica no banco.
export type BoardLayout = Record<string, BoardCell>;

export const MAX_ON_BOARD = 5;
export const BOARD_STORAGE_KEY = 'calculadora-pokeidle:tabuleiro';

const sameCell = (first: BoardCell, other: BoardCell): boolean =>
  first.row === other.row && first.column === other.column;

export const occupantOf = (layout: BoardLayout, cell: BoardCell): string | null =>
  Object.keys(layout).find((id) => sameCell(layout[id], cell)) ?? null;

export const layoutFromPlan = (plan: PositionPlan): BoardLayout =>
  Object.fromEntries(plan.placements.map(({ candidate, row, column }) => [candidate.entry.id, { row, column }]));

// Pôr na casa, como no jogo: soltar em cima de outro troca os dois. Quem vem do banco para cima de
// outro manda esse outro para o banco. Com 5 no tabuleiro, quem vem do banco só entra trocando.
export const placeOnBoard = (layout: BoardLayout, id: string, cell: BoardCell): BoardLayout => {
  if (!isOnBoard(cell)) return layout;
  const from = layout[id];
  const occupant = occupantOf(layout, cell);
  if (occupant === id) return layout;
  const next = { ...layout };
  if (occupant) {
    if (from) next[occupant] = from;
    else delete next[occupant];
  } else if (!from && Object.keys(layout).length >= MAX_ON_BOARD) {
    return layout;
  }
  next[id] = cell;
  return next;
};

export const removeFromBoard = (layout: BoardLayout, id: string): BoardLayout => {
  if (!(id in layout)) return layout;
  const next = { ...layout };
  delete next[id];
  return next;
};

// Tira quem saiu da lista (ou não pode lutar), casas que não existem e casas repetidas.
export const cleanLayout = (layout: BoardLayout, allowedIds: string[]): BoardLayout => {
  const next: BoardLayout = {};
  Object.entries(layout).forEach(([id, cell]) => {
    if (!allowedIds.includes(id) || !isOnBoard(cell) || occupantOf(next, cell)) return;
    if (Object.keys(next).length < MAX_ON_BOARD) next[id] = cell;
  });
  return next;
};

// ---------- Avaliação ----------

export type NoteCode =
  | 'holdsFront'
  | 'fragileFront'
  | 'tankBehind'
  | 'covered'
  | 'farBehind'
  | 'inRange'
  | 'outOfRange'
  | 'rangedFirstTarget';

export type BoardNote = {
  kind: 'pro' | 'con';
  code: NoteCode;
  other: TeamCandidate | null; // o outro pokemon citado (quem protege, quem devia estar na frente)
  steps: number; // casas a andar antes de bater
};

export type Verdict = 'good' | 'warning' | 'bad';

export type PieceEvaluation = {
  candidate: TeamCandidate;
  cell: BoardCell;
  verdict: Verdict;
  notes: BoardNote[];
};

export type BoardWarning = 'empty' | 'notFull' | 'noMelee';

export type BoardEvaluation = {
  pieces: PieceEvaluation[];
  firstTargets: TeamCandidate[];
  warnings: BoardWarning[];
};

// O que deixa a posição ruim: quem não aguenta virar o primeiro alvo.
const SERIOUS: NoteCode[] = ['fragileFront', 'rangedFirstTarget'];

const verdictOf = (notes: BoardNote[]): Verdict => {
  if (notes.some((note) => note.kind === 'con' && SERIOUS.includes(note.code))) return 'bad';
  return notes.some((note) => note.kind === 'con') ? 'warning' : 'good';
};

const note = (kind: BoardNote['kind'], code: NoteCode, other: TeamCandidate | null = null, steps = 0): BoardNote =>
  ({ kind, code, other, steps });

// A fileira da frente do inimigo fica colada na sua (wiki: a da frente encosta na Poke Ball do meio),
// então da fileira r até ela são r + 1 casas. O corpo a corpo chega a 1 casa; o atirador, ao alcance.
// Os inimigos também andam: o número é o que falta só do seu lado.
const stepsToReach = (cell: BoardCell, candidate: TeamCandidate): number =>
  Math.max(0, cell.row + 1 - Math.max(candidate.range, 1));

// Quem está à frente, na mesma coluna ou numa vizinha: é ele que o inimigo encontra primeiro.
const guardOf = (cell: BoardCell, others: { candidate: TeamCandidate; cell: BoardCell }[]) =>
  others
    .filter((other) => other.cell.row < cell.row && Math.abs(other.cell.column - cell.column) <= 1)
    .sort((first, other) => other.cell.row - first.cell.row)[0]?.candidate ?? null;

// Wiki: todo pokemon ataca o inimigo mais perto em casas, então os da fileira mais à frente
// são o primeiro alvo. As regras são as mesmas da sugestão (positioning.ts), uma a uma.
export const evaluateBoard = (layout: BoardLayout, candidates: TeamCandidate[], arena: Arena): BoardEvaluation => {
  const placed = candidates
    .filter((candidate) => layout[candidate.entry.id])
    .map((candidate) => ({ candidate, cell: layout[candidate.entry.id], bulk: bulkOf(candidate, arena) }));
  if (placed.length === 0) return { pieces: [], firstTargets: [], warnings: ['empty'] };

  const frontRow = Math.min(...placed.map((item) => item.cell.row));
  const melee = placed.filter((item) => item.candidate.range === 0);
  const toughestMelee = [...melee].sort((first, other) => other.bulk - first.bulk)[0] ?? null;

  const pieces = placed.map(({ candidate, cell, bulk }) => {
    const notes: BoardNote[] = [];
    const inFront = cell.row === frontRow;
    const others = placed.filter((item) => item.candidate !== candidate);
    const guard = guardOf(cell, others);
    const steps = stepsToReach(cell, candidate);

    if (candidate.range === 0) {
      const sturdy = toughestMelee !== null && bulk >= toughestMelee.bulk * FRONT_BULK_SHARE;
      if (inFront && sturdy) notes.push(note('pro', 'holdsFront'));
      if (inFront && !sturdy) notes.push(note('con', 'fragileFront', toughestMelee?.candidate ?? null));
      if (!inFront && toughestMelee?.candidate === candidate) notes.push(note('con', 'tankBehind'));
      if (!inFront && guard && cell.row - frontRow <= 1) notes.push(note('pro', 'covered', guard));
      if (cell.row >= 2) notes.push(note('con', 'farBehind', null, steps));
    } else {
      notes.push(steps === 0 ? note('pro', 'inRange') : note('con', 'outOfRange', null, steps));
      // Sem nenhum corpo a corpo, alguém tem de ir na frente: o aviso do time já explica isso.
      if (inFront && melee.length > 0) notes.push(note('con', 'rangedFirstTarget'));
      if (!inFront && guard) notes.push(note('pro', 'covered', guard));
    }
    return { candidate, cell, verdict: verdictOf(notes), notes };
  });

  const warnings: BoardWarning[] = [];
  if (placed.length < Math.min(MAX_ON_BOARD, candidates.length)) warnings.push('notFull');
  if (melee.length === 0) warnings.push('noMelee');
  return {
    pieces,
    firstTargets: placed.filter((item) => item.cell.row === frontRow).map((item) => item.candidate),
    warnings,
  };
};

// ---------- Textos ----------

export const noteText = (boardNote: BoardNote, candidate: TeamCandidate, translate: TFunction): string => {
  const values = {
    other: boardNote.other?.pokemon.name ?? '',
    count: boardNote.steps,
    range: rangeLabel(candidate.range, translate),
  };
  if (boardNote.code === 'fragileFront' && (!boardNote.other || boardNote.other === candidate)) {
    return translate('team.board.notes.fragileFrontAlone', values);
  }
  return translate(`team.board.notes.${boardNote.code}`, values);
};

// ---------- Salvar no navegador ----------

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCell = (value: unknown): value is BoardCell =>
  isRecord(value) && Number.isInteger(value.row) && Number.isInteger(value.column) && isOnBoard(value as BoardCell);

export const deserializeBoard = (raw: string | null): BoardLayout => {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return {};
    return Object.fromEntries(Object.entries(data).filter((entry): entry is [string, BoardCell] => isCell(entry[1])));
  } catch {
    return {};
  }
};

export const loadBoard = (storage: Pick<Storage, 'getItem'> | null): BoardLayout => {
  try {
    return deserializeBoard(storage?.getItem(BOARD_STORAGE_KEY) ?? null);
  } catch {
    return {};
  }
};

export const saveBoard = (layout: BoardLayout, storage: Pick<Storage, 'setItem'> | null): boolean => {
  if (!storage) return false;
  try {
    storage.setItem(BOARD_STORAGE_KEY, JSON.stringify(layout));
    return true;
  } catch {
    return false;
  }
};
