import { useTranslation } from 'react-i18next';
import {
  DEFAULT_ROLE_COUNTS, ROLES, ROLE_LABELS, STRONGEST_ROLE_COUNTS, freeSlots, setRoleCount,
} from '../../../../utils/team';
import type { RoleCounts } from '../../../../utils/types';
import styles from './CompositionEditor.module.css';

type CompositionEditorProps = {
  counts: RoleCounts;
  onChange: (counts: RoleCounts) => void;
};

const CompositionEditor = ({ counts, onChange }: CompositionEditorProps) => {
  const { t } = useTranslation();
  const free = freeSlots(counts);
  return (
    <fieldset className={styles.editor}>
      <legend className={styles.legend}>{t('team.composition.legend')}</legend>
      <div className={styles.slots}>
        {ROLES.map((role) => (
          <div key={role} className={styles.slot}>
            <span className={styles.name}>{ROLE_LABELS[role]}</span>
            <button
              type="button" className={styles.step} aria-label={t('team.composition.less', { role: ROLE_LABELS[role] })}
              disabled={counts[role] === 0} onClick={() => onChange(setRoleCount(counts, role, counts[role] - 1))}
            >
              −
            </button>
            <output className={styles.count}>{counts[role]}</output>
            <button
              type="button" className={styles.step} aria-label={t('team.composition.more', { role: ROLE_LABELS[role] })}
              disabled={free === 0} onClick={() => onChange(setRoleCount(counts, role, counts[role] + 1))}
            >
              +
            </button>
          </div>
        ))}
        <div className={`${styles.slot} ${styles.free}`}>
          <span className={styles.name}>{t('team.freeSlot')}</span>
          <output className={styles.count}>{free}</output>
          <span className={styles.hint}>{t('team.composition.anyRole')}</span>
        </div>
      </div>
      <div className={styles.presets}>
        <button type="button" className={styles.preset} onClick={() => onChange({ ...DEFAULT_ROLE_COUNTS })}>
          {t('team.composition.default')}
        </button>
        <button type="button" className={styles.preset} onClick={() => onChange({ ...STRONGEST_ROLE_COUNTS })}>
          {t('team.composition.strongest')}
        </button>
      </div>
    </fieldset>
  );
};

export default CompositionEditor;
