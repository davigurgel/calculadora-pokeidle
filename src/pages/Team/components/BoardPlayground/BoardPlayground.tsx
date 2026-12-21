import { useMemo, useState } from 'react';
import type { DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MAX_ON_BOARD, autoPlace, evaluateBoard, layoutFromPlan, noteText, occupantOf, placeOnBoard, removeFromBoard,
} from '../../../../utils/board';
import type { BoardLayout, Verdict } from '../../../../utils/board';
import { planPositions } from '../../../../utils/positioning';
import type { BoardCell } from '../../../../utils/positioning';
import { rangeLabel } from '../../../../utils/team';
import type { Arena, TeamCandidate } from '../../../../utils/types';
import BoardGrid from '../BoardGrid/BoardGrid';
import CloseIcon from '../../../../components/CloseIcon/CloseIcon';
import OutlandBadge from '../../../../components/OutlandBadge/OutlandBadge';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import styles from './BoardPlayground.module.css';

type BoardPlaygroundProps = {
  candidates: TeamCandidate[]; // a lista inteira, na ordem de força
  team: TeamCandidate[]; // o time sugerido
  arena: Arena;
  layout: BoardLayout;
  onChange: (layout: BoardLayout) => void;
};

const DRAG_TYPE = 'text/plain';

const VERDICT_CLASSES: Record<Verdict, string> = {
  good: styles.verdictGood,
  warning: styles.verdictWarning,
  bad: styles.verdictBad,
};

// Montagem livre: arrastar da lista para a casa (ou tocar no pokemon e depois na casa), e o site
// avalia cada posição na hora, com as mesmas regras da sugestão.
const BoardPlayground = ({ candidates, team, arena, layout, onChange }: BoardPlaygroundProps) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const byId = useMemo(() => new Map(candidates.map((candidate) => [candidate.entry.id, candidate])), [candidates]);
  const teamIds = useMemo(() => new Set(team.map((candidate) => candidate.entry.id)), [team]);
  const evaluation = useMemo(() => evaluateBoard(layout, candidates, arena), [layout, candidates, arena]);
  const canFight = (candidate: TeamCandidate) => candidate.blockers.length === 0;

  const nameOf = (id: string | null) => (id ? byId.get(id)?.pokemon.name ?? '' : '');
  const place = (id: string, cell: BoardCell) => {
    onChange(placeOnBoard(layout, id, cell));
    setSelected(null);
    setFull(false);
  };
  const remove = (id: string) => {
    onChange(removeFromBoard(layout, id));
    setSelected(null);
    setFull(false);
  };

  // Duplo clique: quem está no tabuleiro sai; quem está fora vai sozinho para a melhor casa livre.
  const toggle = (id: string) => {
    const candidate = byId.get(id);
    if (!candidate) return;
    if (id in layout) {
      remove(id);
      return;
    }
    setSelected(null);
    if (Object.keys(layout).length >= MAX_ON_BOARD) {
      setFull(true);
      return;
    }
    onChange(autoPlace(layout, candidate, candidates, arena));
  };

  // Tocar: com alguém escolhido, a casa recebe ele; sem ninguém, escolhe quem está na casa.
  const clickCell = (cell: BoardCell) => {
    if (selected) place(selected, cell);
    else setSelected(occupantOf(layout, cell));
  };
  const dropOnCell = (cell: BoardCell, event: DragEvent<HTMLElement>) => {
    const id = event.dataTransfer.getData(DRAG_TYPE);
    if (byId.has(id)) place(id, cell);
  };
  const startDrag = (id: string, event: DragEvent<HTMLElement>) => {
    event.dataTransfer.setData(DRAG_TYPE, id);
    event.dataTransfer.effectAllowed = 'move';
  };
  const dropOnBench = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    const id = event.dataTransfer.getData(DRAG_TYPE);
    if (id in layout) remove(id);
  };

  const cellLabel = (cell: BoardCell) => {
    const occupant = occupantOf(layout, cell);
    return occupant
      ? t('team.positioning.cell', { name: nameOf(occupant), row: cell.row + 1 })
      : t('team.board.emptyCell', { row: cell.row + 1 });
  };

  return (
    <div className={styles.playground}>
      <p className={styles.intro}>{t('team.board.intro')}</p>
      <div className={styles.toolbar}>
        <button
          type="button" className={styles.tool}
          onClick={() => onChange(layoutFromPlan(planPositions(team, arena)))}
        >
          {t('team.board.useSuggestion')}
        </button>
        <button type="button" className={styles.tool} onClick={() => onChange({})}>{t('team.board.clear')}</button>
      </div>
      <p className={styles.selected} aria-live="polite">
        {selected && t('team.board.selected', { name: nameOf(selected) })}
        {!selected && full && t('team.board.full')}
      </p>

      <div className={styles.columns}>
        <BoardGrid
          label={t('team.positioning.boardLabel')}
          occupied={(cell) => occupantOf(layout, cell) !== null}
          highlighted={(cell) => selected !== null && occupantOf(layout, cell) === selected}
          content={(cell) => {
            const candidate = byId.get(occupantOf(layout, cell) ?? '');
            return candidate ? <PokemonSprite pokemon={candidate.pokemon} fill /> : null;
          }}
          interaction={{
            label: cellLabel,
            onClick: clickCell,
            onDoubleClick: (cell) => {
              const occupant = occupantOf(layout, cell);
              if (occupant) remove(occupant);
            },
            onDrop: dropOnCell,
            onDragStart: (cell, event) => {
              const occupant = occupantOf(layout, cell);
              if (occupant) startDrag(occupant, event);
            },
          }}
        />

        <section
          className={styles.bench} aria-label={t('team.board.bench')}
          onDragOver={(event) => event.preventDefault()} onDrop={dropOnBench}
        >
          <h3 className={styles.benchTitle}>{t('team.board.bench')}</h3>
          <p className={styles.benchHint}>{t('team.board.benchDrop')}</p>
          <ul className={styles.benchList}>
            {candidates.map((candidate) => {
              const id = candidate.entry.id;
              const onBoard = id in layout;
              const allowed = canFight(candidate);
              const classes = [
                styles.benchItem,
                onBoard ? styles.onBoard : '',
                selected === id ? styles.picked : '',
              ].filter(Boolean).join(' ');
              return (
                <li key={id}>
                  <button
                    type="button" className={classes} disabled={!allowed} draggable={allowed}
                    aria-pressed={selected === id}
                    onDragStart={(event) => startDrag(id, event)}
                    onClick={() => setSelected(selected === id ? null : id)}
                    onDoubleClick={() => toggle(id)}
                  >
                    <PokemonSprite pokemon={candidate.pokemon} />
                    {/* Sem o ícone de Outland aqui: o card inteiro é um botão, e o balão também é. */}
                    <span className={styles.benchText}>
                      <strong className={styles.benchName}>{candidate.pokemon.name}</strong>
                      <span className={styles.benchDetail}>
                        {rangeLabel(candidate.range, t)} · {t('team.estimatedPower', { power: candidate.power })}
                      </span>
                      {!allowed && <span className={styles.benchTag}>{t('team.board.blocked')}</span>}
                      {allowed && teamIds.has(id) && <span className={styles.benchTag}>{t('team.board.inTeam')}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className={styles.evaluation} aria-live="polite">
        <h3 className={styles.evaluationTitle}>{t('team.board.evaluation')}</h3>
        {evaluation.firstTargets.length > 0 && (
          <p className={styles.firstTarget}>
            {t('team.board.firstTarget', { names: evaluation.firstTargets.map((candidate) => candidate.pokemon.name) })}
          </p>
        )}
        {evaluation.warnings.map((warning) => (
          <p key={warning} className={styles.warning}>{t(`team.board.warnings.${warning}`)}</p>
        ))}
        <ul className={styles.pieces}>
          {[...evaluation.pieces]
            .sort((first, other) => first.cell.row - other.cell.row || first.cell.column - other.cell.column)
            .map((piece) => (
              <li key={piece.candidate.entry.id} className={`${styles.piece} ${VERDICT_CLASSES[piece.verdict]}`}>
                <div className={styles.pieceHeader}>
                  <PokemonSprite pokemon={piece.candidate.pokemon} />
                  <p className={styles.pieceTitle}>
                    <strong>
                      {piece.candidate.pokemon.name}
                      <OutlandBadge dexNumber={piece.candidate.pokemon.dexNumber} />
                    </strong>
                    <span className={styles.pieceCell}>
                      {t('team.board.row', { row: piece.cell.row + 1 })}
                    </span>
                  </p>
                  <span className={styles.verdict}>{t(`team.board.verdicts.${piece.verdict}`)}</span>
                  <button
                    type="button" className={styles.remove}
                    aria-label={t('team.board.remove', { name: piece.candidate.pokemon.name })}
                    onClick={() => remove(piece.candidate.entry.id)}
                  >
                    <CloseIcon size={16} />
                  </button>
                </div>
                <ul className={styles.notes}>
                  {piece.notes.map((boardNote) => (
                    <li key={boardNote.code} className={boardNote.kind === 'pro' ? styles.pro : styles.con}>
                      <span className={styles.mark} aria-hidden="true">{boardNote.kind === 'pro' ? '✓' : '✗'}</span>
                      {noteText(boardNote, piece.candidate, t)}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
};

export default BoardPlayground;
