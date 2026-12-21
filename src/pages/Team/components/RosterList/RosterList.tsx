import { useTranslation } from 'react-i18next';
import type { Arena, RosterEntry, TeamPlan } from '../../../../utils/types';
import RosterItem from '../RosterItem/RosterItem';
import styles from './RosterList.module.css';

type RosterListProps = {
  roster: RosterEntry[];
  plan: TeamPlan;
  arena: Arena;
  bandSize: number;
  onUpdate: (id: string, patch: Partial<RosterEntry>) => void;
  onRemove: (id: string) => void;
};

const RosterList = ({ roster, plan, arena, bandSize, onUpdate, onRemove }: RosterListProps) => {
  const { t } = useTranslation();
  if (roster.length === 0) return null;
  const candidateById = new Map(plan.candidates.map((candidate) => [candidate.entry.id, candidate]));
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{t('team.list.heading', { count: roster.length })}</h2>
      <p className={styles.caption}>{t('team.list.caption')}</p>
      <ul className={styles.list}>
        {roster.map((entry) => (
          <RosterItem
            key={entry.id}
            entry={entry}
            candidate={candidateById.get(entry.id) ?? null}
            advice={plan.advice[entry.id]}
            arena={arena}
            bandSize={bandSize}
            onUpdate={(patch) => onUpdate(entry.id, patch)}
            onRemove={() => onRemove(entry.id)}
          />
        ))}
      </ul>
    </section>
  );
};

export default RosterList;
