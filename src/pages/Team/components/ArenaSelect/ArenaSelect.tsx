import { useTranslation } from 'react-i18next';
import type { Arena } from '../../../../utils/types';
import { ARENA_IDS } from '../../../../utils/utils';
import styles from './ArenaSelect.module.css';

type ArenaSelectProps = {
  label: string;
  arena: Arena;
  onChange: (arena: Arena) => void;
};

const ArenaSelect = ({ label, arena, onChange }: ArenaSelectProps) => {
  const { t } = useTranslation();
  return (
    <label className={styles.field}>{label}
      <select className={styles.select} value={arena} onChange={(event) => onChange(event.target.value as Arena)}>
        {ARENA_IDS.map((id) => <option key={id} value={id}>{t(`arenas.${id}.label`)}</option>)}
      </select>
    </label>
  );
};

export default ArenaSelect;
