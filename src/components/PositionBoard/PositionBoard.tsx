import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BOARD_COLUMNS, BOARD_ROWS, isOnBoard, placementText, planPositions } from '../../utils/positioning';
import type { Arena, TeamCandidate } from '../../utils/types';
import PokemonSprite from '../PokemonSprite/PokemonSprite';
import styles from './PositionBoard.module.css';

type PositionBoardProps = {
  team: TeamCandidate[];
  arena: Arena;
};

const ROW_INDEXES = BOARD_ROWS.map((_row, index) => index);
const COLUMN_INDEXES = Array.from({ length: BOARD_COLUMNS }, (_value, index) => index);

// A sua metade do tabuleiro, como na tela "Sua equipe de PvP": a frente (colada no adversário) em cima,
// a entrada embaixo. O desenho é só ilustração: a lista abaixo diz a mesma coisa em texto.
const PositionBoard = ({ team, arena }: PositionBoardProps) => {
  const { t } = useTranslation();
  const plan = useMemo(() => planPositions(team, arena), [team, arena]);
  const ordered = [...plan.placements].sort((first, other) => first.row - other.row || first.column - other.column);
  const placementAt = (row: number, column: number) =>
    plan.placements.find((placement) => placement.row === row && placement.column === column);

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{t('team.positioning.heading')}</h2>
      <p className={styles.caption}>{t('team.positioning.caption')}</p>
      <div className={styles.layout}>
        <div className={styles.boardWrap}>
          <p className={styles.side} aria-hidden="true">↑ {t('team.positioning.enemySide')}</p>
          <div className={styles.board} role="img" aria-label={t('team.positioning.boardLabel')}>
            {ROW_INDEXES.map((row) => COLUMN_INDEXES.map((column) => {
              if (!isOnBoard({ row, column })) return <span key={`${row}-${column}`} className={styles.void} />;
              const placement = placementAt(row, column);
              return (
                <span
                  key={`${row}-${column}`}
                  className={placement ? `${styles.cell} ${styles.taken}` : styles.cell}
                  title={placement ? t('team.positioning.cell', { name: placement.candidate.pokemon.name, row: row + 1 }) : undefined}
                >
                  {placement && <PokemonSprite pokemon={placement.candidate.pokemon} fill />}
                </span>
              );
            }))}
          </div>
          <p className={styles.entrance} aria-hidden="true">{t('team.positioning.entrance')}</p>
        </div>
        <ol className={styles.reasons}>
          {ordered.map((placement) => (
            <li key={placement.candidate.entry.id} className={styles.reason}>
              <span className={styles.sprite}><PokemonSprite pokemon={placement.candidate.pokemon} /></span>
              <p className={styles.text}>
                <strong className={styles.name}>{placement.candidate.pokemon.name}</strong>
                <span>{placementText(placement, t)}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
      {plan.warnings.map((warning) => (
        <p key={warning} className={styles.warning}>{t(`team.positioning.warnings.${warning}`)}</p>
      ))}
      <p className={styles.note}>{t('team.positioning.note')}</p>
    </section>
  );
};

export default PositionBoard;
