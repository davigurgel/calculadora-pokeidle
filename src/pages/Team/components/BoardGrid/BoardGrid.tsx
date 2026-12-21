import type { DragEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BOARD_COLUMNS, BOARD_ROWS, isOnBoard } from '../../../../utils/positioning';
import type { BoardCell } from '../../../../utils/positioning';
import styles from './BoardGrid.module.css';

// Com estas funções as casas viram botões: clicar, tocar ou soltar um pokemon arrastado.
export type BoardInteraction = {
  label: (cell: BoardCell) => string;
  onClick: (cell: BoardCell) => void;
  onDoubleClick?: (cell: BoardCell) => void;
  onDrop: (cell: BoardCell, event: DragEvent<HTMLElement>) => void;
  onDragStart?: (cell: BoardCell, event: DragEvent<HTMLElement>) => void;
};

type BoardGridProps = {
  label: string;
  content: (cell: BoardCell) => ReactNode; // o que vai dentro da casa (o sprite de quem está nela)
  occupied: (cell: BoardCell) => boolean;
  highlighted?: (cell: BoardCell) => boolean;
  interaction?: BoardInteraction;
};

const ROW_INDEXES = BOARD_ROWS.map((_row, index) => index);
const COLUMN_INDEXES = Array.from({ length: BOARD_COLUMNS }, (_value, index) => index);

// A sua metade do tabuleiro, como na tela "Sua equipe de PvP": a frente (colada no adversário)
// em cima, a entrada embaixo. As pontas da frente e do corredor não existem e ficam vazias.
const BoardGrid = ({ label, content, occupied, highlighted, interaction }: BoardGridProps) => {
  const { t } = useTranslation();

  const classesOf = (cell: BoardCell): string => [
    styles.cell,
    occupied(cell) ? styles.taken : '',
    highlighted?.(cell) ? styles.highlighted : '',
    interaction ? styles.interactive : '',
  ].filter(Boolean).join(' ');

  const renderCell = (cell: BoardCell) => {
    const key = `${cell.row}-${cell.column}`;
    if (!isOnBoard(cell)) return <span key={key} className={styles.void} />;
    if (!interaction) return <span key={key} className={classesOf(cell)}>{content(cell)}</span>;
    return (
      <button
        key={key} type="button" className={classesOf(cell)} aria-label={interaction.label(cell)}
        draggable={occupied(cell)}
        onClick={() => interaction.onClick(cell)}
        onDoubleClick={() => interaction.onDoubleClick?.(cell)}
        onDragStart={(event) => interaction.onDragStart?.(cell, event)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          interaction.onDrop(cell, event);
        }}
      >
        {content(cell)}
      </button>
    );
  };

  return (
    <div className={styles.wrap}>
      <p className={styles.side} aria-hidden="true">↑ {t('team.positioning.enemySide')}</p>
      <div className={styles.board} role={interaction ? 'group' : 'img'} aria-label={label}>
        {ROW_INDEXES.map((row) => COLUMN_INDEXES.map((column) => renderCell({ row, column })))}
      </div>
      <p className={styles.entrance} aria-hidden="true">{t('team.positioning.entrance')}</p>
    </div>
  );
};

export default BoardGrid;
