import type { Arena, LevelMode } from '../../utils/types';
import { ARENA_OPTIONS, LEVEL_MODES } from '../../utils/utils';
import styles from './Controls.module.css';

type ControlsProps = {
  arena: Arena;
  setArena: (arena: Arena) => void;
  levelMode: LevelMode;
  setLevelMode: (levelMode: LevelMode) => void;
  levelInput: string;
  setLevelInput: (levelInput: string) => void;
};

const Controls = ({ arena, setArena, levelMode, setLevelMode, levelInput, setLevelInput }: ControlsProps) => (
  <div className={styles.controls}>
    <label className={styles.field}>Onde vai lutar
      <select className={styles.select} value={arena} onChange={(event) => setArena(event.target.value as Arena)}>
        {ARENA_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
    <label className={styles.field}>Nível usado
      <select
        className={styles.select} value={levelMode}
        onChange={(event) => setLevelMode(event.target.value as LevelMode)}
      >
        {LEVEL_MODES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
    {levelMode === 'igual' && (
      <label className={styles.field}>Nível
        <input
          className={styles.number} type="number" min="1" step="1"
          value={levelInput} onChange={(event) => setLevelInput(event.target.value)}
        />
      </label>
    )}
  </div>
);

export default Controls;
