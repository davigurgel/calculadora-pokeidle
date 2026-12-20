import { describe, expect, it } from 'vitest';
import i18n from '../i18n/i18n';
import {
  autoPlace, bestCellFor, boardScore, BOARD_STORAGE_KEY, MAX_ON_BOARD, cleanLayout, deserializeBoard, evaluateBoard, layoutFromPlan, loadBoard,
  noteText, occupantOf, placeOnBoard, removeFromBoard, saveBoard,
} from './board';
import type { BoardLayout, NoteCode, PieceEvaluation } from './board';
import { makeCandidate } from './fixtures/candidate';
import { planPositions } from './positioning';

const tank = makeCandidate('Tank', 0, { HP: 300, DEF: 300, 'SP.DEF': 300 });
const glass = makeCandidate('Glass', 0, { HP: 120, DEF: 80, 'SP.DEF': 80, ATK: 400 });
const archer = makeCandidate('Archer', 3, { HP: 120, 'SP.ATK': 400 });
const sniper = makeCandidate('Sniper', 4, { HP: 120, 'SP.ATK': 400 });
const all = [tank, glass, archer, sniper];

const piece = (pieces: PieceEvaluation[], name: string) =>
  pieces.find((item) => item.candidate.pokemon.name === name) as PieceEvaluation;
const codes = (evaluation: PieceEvaluation): NoteCode[] => evaluation.notes.map((item) => item.code);

describe('mexer no tabuleiro', () => {
  it('põe na casa vazia', () => {
    expect(placeOnBoard({}, 'Tank', { row: 0, column: 3 })).toEqual({ Tank: { row: 0, column: 3 } });
  });

  it('não põe em casa que não existe', () => {
    expect(placeOnBoard({}, 'Tank', { row: 0, column: 0 })).toEqual({});
  });

  it('soltar em cima de outro troca os dois', () => {
    const layout = { Tank: { row: 0, column: 3 }, Glass: { row: 1, column: 2 } };
    expect(placeOnBoard(layout, 'Glass', { row: 0, column: 3 })).toEqual({
      Tank: { row: 1, column: 2 }, Glass: { row: 0, column: 3 },
    });
  });

  it('quem vem da lista para cima de outro manda o outro para a lista', () => {
    expect(placeOnBoard({ Tank: { row: 0, column: 3 } }, 'Glass', { row: 0, column: 3 }))
      .toEqual({ Glass: { row: 0, column: 3 } });
  });

  it('com 5 no tabuleiro, quem vem da lista só entra trocando', () => {
    const full: BoardLayout = Object.fromEntries([1, 2, 3, 4, 5].map((column) => [`p${column}`, { row: 0, column }]));
    expect(Object.keys(full)).toHaveLength(MAX_ON_BOARD);
    expect(placeOnBoard(full, 'novo', { row: 1, column: 0 })).toBe(full);
    expect(placeOnBoard(full, 'novo', { row: 0, column: 1 })).toMatchObject({ novo: { row: 0, column: 1 } });
    expect(placeOnBoard(full, 'p1', { row: 1, column: 0 })).toMatchObject({ p1: { row: 1, column: 0 } });
  });

  it('tira do tabuleiro e acha quem está numa casa', () => {
    const layout = { Tank: { row: 0, column: 3 } };
    expect(occupantOf(layout, { row: 0, column: 3 })).toBe('Tank');
    expect(occupantOf(layout, { row: 0, column: 4 })).toBeNull();
    expect(removeFromBoard(layout, 'Tank')).toEqual({});
    expect(removeFromBoard(layout, 'outro')).toBe(layout);
  });

  it('limpa quem saiu da lista, casa inválida e casa repetida', () => {
    const layout = {
      Tank: { row: 0, column: 3 }, Glass: { row: 0, column: 3 }, Archer: { row: 4, column: 0 }, Gone: { row: 1, column: 1 },
    };
    expect(cleanLayout(layout, ['Tank', 'Glass', 'Archer'])).toEqual({ Tank: { row: 0, column: 3 } });
  });

  it('começa pela sugestão', () => {
    const layout = layoutFromPlan(planPositions([tank, glass], 'pvp'));
    expect(layout.Tank).toEqual({ row: 0, column: 3 });
    expect(layout.Glass.row).toBe(1);
  });
});

describe('avaliar a posição', () => {
  it('a sugestão é avaliada como boa para todos', () => {
    const layout = layoutFromPlan(planPositions(all, 'pvp'));
    const { pieces, firstTargets, warnings } = evaluateBoard(layout, all, 'pvp');
    expect(pieces.map((item) => item.verdict)).toEqual(['good', 'good', 'good', 'good']);
    expect(firstTargets.map((item) => item.pokemon.name)).toEqual(['Tank']);
    expect(warnings).toEqual([]);
  });

  it('o tanque na frente segura os inimigos', () => {
    const { pieces } = evaluateBoard({ Tank: { row: 0, column: 3 } }, [tank], 'pvp');
    expect(codes(piece(pieces, 'Tank'))).toEqual(['holdsFront']);
  });

  it('o corpo a corpo frágil na frente é posição ruim, e o site diz atrás de quem ir', () => {
    const { pieces } = evaluateBoard({ Glass: { row: 0, column: 3 }, Tank: { row: 1, column: 3 } }, [tank, glass], 'pvp');
    const glassPiece = piece(pieces, 'Glass');
    expect(glassPiece.verdict).toBe('bad');
    expect(glassPiece.notes[0]).toMatchObject({ kind: 'con', code: 'fragileFront' });
    expect(glassPiece.notes[0].other?.pokemon.name).toBe('Tank');
    expect(codes(piece(pieces, 'Tank'))).toContain('tankBehind');
  });

  it('o corpo a corpo frágil atrás do tanque está protegido', () => {
    const { pieces } = evaluateBoard({ Tank: { row: 0, column: 3 }, Glass: { row: 1, column: 2 } }, [tank, glass], 'pvp');
    expect(piece(pieces, 'Glass')).toMatchObject({ verdict: 'good' });
    expect(piece(pieces, 'Glass').notes[0]).toMatchObject({ kind: 'pro', code: 'covered' });
  });

  it('o corpo a corpo no fundo anda casas a mais', () => {
    const { pieces } = evaluateBoard({ Tank: { row: 0, column: 3 }, Glass: { row: 3, column: 3 } }, [tank, glass], 'pvp');
    const note = piece(pieces, 'Glass').notes.find((item) => item.code === 'farBehind');
    expect(note).toMatchObject({ kind: 'con', steps: 3 });
    expect(piece(pieces, 'Glass').verdict).toBe('warning');
  });

  it('o atirador longe demais para o alcance anda antes do primeiro golpe', () => {
    const { pieces } = evaluateBoard({ Tank: { row: 0, column: 3 }, Archer: { row: 4, column: 3 } }, [tank, archer], 'pvp');
    expect(piece(pieces, 'Archer').notes[0]).toMatchObject({ kind: 'con', code: 'outOfRange', steps: 2 });
  });

  it('o atirador na fileira da frente, mesmo ao lado de um corpo a corpo, é posição ruim', () => {
    const { pieces } = evaluateBoard(
      { Tank: { row: 0, column: 3 }, Archer: { row: 0, column: 4 } }, [tank, archer], 'pvp',
    );
    expect(piece(pieces, 'Archer').verdict).toBe('bad');
  });

  it('sem corpo a corpo, o atirador da frente não leva contra (o aviso do time explica)', () => {
    const { pieces, warnings } = evaluateBoard({ Archer: { row: 1, column: 3 } }, [archer], 'pvp');
    expect(codes(piece(pieces, 'Archer'))).not.toContain('rangedFirstTarget');
    expect(warnings).toContain('noMelee');
  });

  it('o atirador à frente dos corpo a corpo vira o primeiro alvo', () => {
    const { pieces, firstTargets } = evaluateBoard(
      { Archer: { row: 0, column: 3 }, Tank: { row: 1, column: 3 } }, [tank, archer], 'pvp',
    );
    expect(piece(pieces, 'Archer').verdict).toBe('bad');
    expect(codes(piece(pieces, 'Archer'))).toContain('rangedFirstTarget');
    expect(firstTargets.map((item) => item.pokemon.name)).toEqual(['Archer']);
  });

  it('avisa tabuleiro vazio, vaga sobrando e time sem corpo a corpo', () => {
    expect(evaluateBoard({}, all, 'pvp').warnings).toEqual(['empty']);
    expect(evaluateBoard({ Archer: { row: 2, column: 3 } }, all, 'pvp').warnings).toEqual(['notFull', 'noMelee']);
  });

  it('quem não está no tabuleiro não é avaliado', () => {
    expect(evaluateBoard({ Tank: { row: 0, column: 3 } }, all, 'pvp').pieces).toHaveLength(1);
  });
});

describe('textos da avaliação', () => {
  const portuguese = i18n.getFixedT('pt-BR');

  it('cita o outro pokemon e conta as casas', () => {
    const { pieces } = evaluateBoard({ Glass: { row: 0, column: 3 }, Tank: { row: 1, column: 3 } }, [tank, glass], 'pvp');
    expect(noteText(piece(pieces, 'Glass').notes[0], glass, portuguese)).toContain('Melhor atrás do Tank');
    const far = evaluateBoard({ Tank: { row: 0, column: 3 }, Archer: { row: 4, column: 3 } }, [tank, archer], 'pvp');
    expect(noteText(piece(far.pieces, 'Archer').notes[0], archer, portuguese))
      .toBe('Longe demais para o alcance de 3🏹: anda 2 casas antes do primeiro golpe.');
    expect(noteText(piece(far.pieces, 'Archer').notes[0], archer, i18n.getFixedT('en-US')))
      .toBe('Too far for its range of 3🏹: it walks 2 squares before the first hit.');
  });
});

describe('salvar a montagem', () => {
  const memoryStorage = () => {
    const data = new Map<string, string>();
    return {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value); },
    };
  };

  it('volta igual ao que foi salvo, com a chave do projeto', () => {
    const storage = memoryStorage();
    const layout = { Tank: { row: 0, column: 3 } };
    expect(saveBoard(layout, storage)).toBe(true);
    expect(storage.getItem(BOARD_STORAGE_KEY)).not.toBeNull();
    expect(loadBoard(storage)).toEqual(layout);
  });

  it('dado corrompido ou casa inválida é ignorado', () => {
    expect(deserializeBoard('{')).toEqual({});
    expect(deserializeBoard('[1]')).toEqual({});
    expect(deserializeBoard('{"Tank":{"row":0,"column":0},"Glass":{"row":1,"column":2}}'))
      .toEqual({ Glass: { row: 1, column: 2 } });
    expect(loadBoard(null)).toEqual({});
    expect(saveBoard({}, null)).toBe(false);
  });
});

describe('colocar sozinho (duplo clique)', () => {
  it('tabuleiro vazio: o corpo a corpo resistente vai na frente, no centro', () => {
    expect(bestCellFor({}, tank, all, 'pvp')).toEqual({ row: 0, column: 3 });
  });

  it('tabuleiro vazio: o atirador vai na fileira do alcance', () => {
    expect(bestCellFor({}, sniper, all, 'pvp')).toEqual({ row: 3, column: 3 });
  });

  it('com o tanque na frente, o corpo a corpo frágil vai para trás dele, não para a frente', () => {
    const cell = bestCellFor({ Tank: { row: 0, column: 3 } }, glass, all, 'pvp');
    expect(cell?.row).toBe(1);
    expect(Math.abs((cell?.column ?? 0) - 3)).toBeLessThanOrEqual(1);
  });

  it('com o frágil na frente, o tanque vai para a frente também', () => {
    expect(bestCellFor({ Glass: { row: 0, column: 3 } }, tank, all, 'pvp')?.row).toBe(0);
  });

  it('o atirador fica atrás de quem já está na frente, onde o alcance chega', () => {
    const cell = bestCellFor({ Tank: { row: 0, column: 3 }, Glass: { row: 1, column: 2 } }, archer, all, 'pvp');
    expect(cell).not.toBeNull();
    const evaluation = evaluateBoard({ Tank: { row: 0, column: 3 }, Glass: { row: 1, column: 2 }, Archer: cell as { row: number; column: number } }, all, 'pvp');
    expect(piece(evaluation.pieces, 'Archer').verdict).toBe('good');
  });

  it('a casa escolhida é a de melhor nota entre as livres', () => {
    const layout = { Tank: { row: 0, column: 3 } };
    const chosen = bestCellFor(layout, glass, all, 'pvp') as { row: number; column: number };
    const chosenScore = boardScore(evaluateBoard({ ...layout, Glass: chosen }, all, 'pvp'));
    const frontScore = boardScore(evaluateBoard({ ...layout, Glass: { row: 0, column: 4 } }, all, 'pvp'));
    expect(chosenScore).toBeGreaterThan(frontScore);
  });

  it('tabuleiro cheio ou quem já está nele: não muda nada', () => {
    const full: BoardLayout = Object.fromEntries([1, 2, 3, 4, 5].map((column) => [`p${column}`, { row: 0, column }]));
    expect(bestCellFor(full, tank, all, 'pvp')).toBeNull();
    expect(autoPlace(full, tank, all, 'pvp')).toBe(full);
    const layout = { Tank: { row: 0, column: 3 } };
    expect(autoPlace(layout, tank, all, 'pvp')).toBe(layout);
  });

  it('autoPlace põe na casa escolhida', () => {
    expect(autoPlace({}, tank, all, 'pvp')).toEqual({ Tank: { row: 0, column: 3 } });
  });
});
