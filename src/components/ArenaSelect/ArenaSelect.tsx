import type { Arena } from '../../utils/types';
import { ARENA_OPTIONS } from '../../utils/utils';
import styles from './ArenaSelect.module.css';

type ArenaSelectProps = {
  label: string;
  arena: Arena;
  onChange: (arena: Arena) => void;
};

const ArenaSelect = ({ label, arena, onChange }: ArenaSelectProps) => (
  <label className={styles.field}>{label}
    <select className={styles.select} value={arena} onChange={(event) => onChange(event.target.value as Arena)}>
      {ARENA_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
);

export default ArenaSelect;
