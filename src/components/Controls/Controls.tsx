import type { Mode } from '../../utils/types';
import { MODES } from '../../utils/utils';
import styles from './Controls.module.css';

type ControlsProps = {
  mode: Mode;
  setMode: (mode: Mode) => void;
  levelInput: string;
  setLevelInput: (levelInput: string) => void;
  compress: boolean;
  setCompress: (compress: boolean) => void;
};

const Controls = ({ mode, setMode, levelInput, setLevelInput, compress, setCompress }: ControlsProps) => (
  <div className={styles.controls}>
    <label className={styles.field}>Comparar em
      <select className={styles.select} value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
        {MODES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
    {mode === 'igual' && (
      <>
        <label className={styles.field}>Nível
          <input
            className={styles.number} type="number" min="1" step="1"
            value={levelInput} onChange={(event) => setLevelInput(event.target.value)}
          />
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={compress} onChange={(event) => setCompress(event.target.checked)} /> Comprimir como no PvP
        </label>
      </>
    )}
  </div>
);

export default Controls;
