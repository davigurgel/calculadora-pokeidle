import {
  DEFAULT_ROLE_COUNTS, FREE_SLOT_LABEL, ROLES, ROLE_LABELS, STRONGEST_ROLE_COUNTS, freeSlots, setRoleCount,
} from '../../utils/team';
import type { RoleCounts } from '../../utils/types';
import styles from './CompositionEditor.module.css';

type CompositionEditorProps = {
  counts: RoleCounts;
  onChange: (counts: RoleCounts) => void;
};

const CompositionEditor = ({ counts, onChange }: CompositionEditorProps) => {
  const free = freeSlots(counts);
  return (
    <fieldset className={styles.editor}>
      <legend className={styles.legend}>Composição do time (5 vagas)</legend>
      <div className={styles.slots}>
        {ROLES.map((role) => (
          <div key={role} className={styles.slot}>
            <span className={styles.name}>{ROLE_LABELS[role]}</span>
            <button
              type="button" className={styles.step} aria-label={`Menos uma vaga de ${ROLE_LABELS[role]}`}
              disabled={counts[role] === 0} onClick={() => onChange(setRoleCount(counts, role, counts[role] - 1))}
            >
              −
            </button>
            <output className={styles.count}>{counts[role]}</output>
            <button
              type="button" className={styles.step} aria-label={`Mais uma vaga de ${ROLE_LABELS[role]}`}
              disabled={free === 0} onClick={() => onChange(setRoleCount(counts, role, counts[role] + 1))}
            >
              +
            </button>
          </div>
        ))}
        <div className={styles.slot}>
          <span className={styles.name}>{FREE_SLOT_LABEL}</span>
          <output className={styles.count}>{free}</output>
          <span className={styles.hint}>qualquer função</span>
        </div>
      </div>
      <div className={styles.presets}>
        <button type="button" className={styles.preset} onClick={() => onChange({ ...DEFAULT_ROLE_COUNTS })}>
          Padrão: 1 Tank, 2 Bruisers, 2 Carries
        </button>
        <button type="button" className={styles.preset} onClick={() => onChange({ ...STRONGEST_ROLE_COUNTS })}>
          Só os 5 mais fortes
        </button>
      </div>
    </fieldset>
  );
};

export default CompositionEditor;
