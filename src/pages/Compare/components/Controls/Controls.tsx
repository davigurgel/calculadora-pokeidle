import { useTranslation } from 'react-i18next';
import type { Arena, LevelMode } from '../../../../utils/types';
import { ARENA_IDS, LEVEL_MODE_IDS } from '../../../../utils/utils';
import styles from './Controls.module.css';

type ControlsProps = {
  arena: Arena;
  setArena: (arena: Arena) => void;
  levelMode: LevelMode;
  setLevelMode: (levelMode: LevelMode) => void;
  levelInput: string;
  setLevelInput: (levelInput: string) => void;
};

const Controls = ({ arena, setArena, levelMode, setLevelMode, levelInput, setLevelInput }: ControlsProps) => {
  const { t } = useTranslation();
  return (
    <div className={styles.controls}>
      <label className={styles.field}>{t('compare.arena')}
        <select className={styles.select} value={arena} onChange={(event) => setArena(event.target.value as Arena)}>
          {ARENA_IDS.map((id) => <option key={id} value={id}>{t(`arenas.${id}.label`)}</option>)}
        </select>
      </label>
      <label className={styles.field}>{t('compare.levelMode')}
        <select
          className={styles.select} value={levelMode}
          onChange={(event) => setLevelMode(event.target.value as LevelMode)}
        >
          {LEVEL_MODE_IDS.map((id) => <option key={id} value={id}>{t(`compare.levelModes.${id}`)}</option>)}
        </select>
      </label>
      {levelMode === 'igual' && (
        <label className={styles.field}>{t('common.level')}
          <input
            className={styles.number} type="number" min="1" step="1"
            value={levelInput} onChange={(event) => setLevelInput(event.target.value)}
          />
        </label>
      )}
    </div>
  );
};

export default Controls;
