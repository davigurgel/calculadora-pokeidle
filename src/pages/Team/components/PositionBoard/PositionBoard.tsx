import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { placementText, planPositions } from '../../../../utils/positioning';
import type { BoardCell } from '../../../../utils/positioning';
import type { Arena, TeamCandidate } from '../../../../utils/types';
import BoardGrid from '../BoardGrid/BoardGrid';
import OutlandBadge from '../../../../components/OutlandBadge/OutlandBadge';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import styles from './PositionBoard.module.css';

type PositionBoardProps = {
  team: TeamCandidate[];
  arena: Arena;
  onOpenBoard: () => void;
};

// A sugestão: o desenho é só ilustração, e a lista ao lado diz a mesma coisa em texto.
const PositionBoard = ({ team, arena, onOpenBoard }: PositionBoardProps) => {
  const { t } = useTranslation();
  const plan = useMemo(() => planPositions(team, arena), [team, arena]);
  const ordered = [...plan.placements].sort((first, other) => first.row - other.row || first.column - other.column);
  const placementAt = ({ row, column }: BoardCell) =>
    plan.placements.find((placement) => placement.row === row && placement.column === column);

  return (
    <section className={styles.section}>
      <div className={styles.top}>
        <div>
          <h2 className={styles.heading}>{t('team.positioning.heading')}</h2>
          <p className={styles.caption}>{t('team.positioning.caption')}</p>
        </div>
        <button type="button" className={styles.open} onClick={onOpenBoard}>{t('team.board.open')}</button>
      </div>
      <div className={styles.layout}>
        <div className={styles.boardWrap}>
          <BoardGrid
            label={t('team.positioning.boardLabel')}
            occupied={(cell) => placementAt(cell) !== undefined}
            content={(cell) => {
              const placement = placementAt(cell);
              return placement ? <PokemonSprite pokemon={placement.candidate.pokemon} fill /> : null;
            }}
          />
        </div>
        <ol className={styles.reasons}>
          {ordered.map((placement) => (
            <li key={placement.candidate.entry.id} className={styles.reason}>
              <span className={styles.sprite}><PokemonSprite pokemon={placement.candidate.pokemon} /></span>
              <p className={styles.text}>
                <strong className={styles.name}>
                  {placement.candidate.pokemon.name}
                  <OutlandBadge dexNumber={placement.candidate.pokemon.dexNumber} />
                </strong>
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
