import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { browserStorage, loadTeam, saveTeam } from '../../utils/storage';
import {
  buildTeamPlan, candidateLabel, createRosterEntry, removeRosterEntry, restoreRosterEntry, updateRosterEntry,
} from '../../utils/team';
import type { Arena, RemovedEntry, RoleCounts, RosterEntry, TeamState, ToastData } from '../../utils/types';
import ArenaSelect from '../ArenaSelect/ArenaSelect';
import BandSizeField from '../BandSizeField/BandSizeField';
import CompositionEditor from '../CompositionEditor/CompositionEditor';
import Modal from '../Modal/Modal';
import PlusIcon from '../PlusIcon/PlusIcon';
import RosterForm from '../RosterForm/RosterForm';
import RosterList from '../RosterList/RosterList';
import TeamNotes from '../TeamNotes/TeamNotes';
import TeamResult from '../TeamResult/TeamResult';
import Toast from '../Toast/Toast';
import styles from './TeamPage.module.css';

const TeamPage = () => {
  const { t } = useTranslation();
  const [state, setState] = useState<TeamState>(() => loadTeam(browserStorage()));
  const [saved, setSaved] = useState(true);
  // Só a última remoção pode ser desfeita: uma nova remoção troca o aviso.
  const [removed, setRemoved] = useState<RemovedEntry | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [adding, setAdding] = useState(false);
  useEffect(() => setSaved(saveTeam(state, browserStorage())), [state]);

  const plan = useMemo(
    () => buildTeamPlan(state.roster, state.roleCounts, state.arena, state.bandSize),
    [state.roster, state.roleCounts, state.arena, state.bandSize],
  );

  const addEntry = (text: string, tag: string): string | null => {
    const result = createRosterEntry(text, tag, state.roster);
    if (!result.ok) return t(`team.errors.${result.reason}`);
    setState((current) => ({ ...current, roster: [...current.roster, result.entry] }));
    setAdding(false);
    return null;
  };
  const updateEntry = (id: string, patch: Partial<RosterEntry>) =>
    setState((current) => ({ ...current, roster: updateRosterEntry(current.roster, id, patch) }));
  const removeEntry = (id: string) => {
    const index = state.roster.findIndex((entry) => entry.id === id);
    if (index < 0) return;
    const candidate = plan.candidates.find((item) => item.entry.id === id);
    const label = candidate ? candidateLabel(candidate) : t('team.list.thisFicha');
    setRemoved({ entry: state.roster[index], index, label });
    setToast({ id: Date.now(), title: label, message: t('team.list.removed') });
    setState((current) => ({ ...current, roster: removeRosterEntry(current.roster, id) }));
  };
  const closeToast = () => {
    setToast(null);
    setRemoved(null);
  };
  const undoRemoval = () => {
    if (removed) {
      setState((current) => ({ ...current, roster: restoreRosterEntry(current.roster, removed.entry, removed.index) }));
    }
    closeToast();
  };
  const setArena = (arena: Arena) => setState((current) => ({ ...current, arena }));
  const setRoleCounts = (roleCounts: RoleCounts) => setState((current) => ({ ...current, roleCounts }));
  const setBandSize = (bandSize: number) => setState((current) => ({ ...current, bandSize }));
  const isHunt = state.arena === 'hunt';

  return (
    <>
      <p className={styles.intro}>{t('team.intro')}</p>
      {!saved && <p className={styles.warning}>{t('team.notSaved')}</p>}
      <button type="button" className={styles.addButton} onClick={() => setAdding(true)}>
        <PlusIcon size={18} />
        {t('team.add')}
      </button>
      <Modal open={adding} title={t('team.add')} onClose={() => setAdding(false)}>
        <RosterForm onAdd={addEntry} onCancel={() => setAdding(false)} />
      </Modal>
      <div className={styles.settings}>
        <ArenaSelect label={t('team.arena')} arena={state.arena} onChange={setArena} />
        {isHunt
          ? <BandSizeField bandSize={state.bandSize} onChange={setBandSize} />
          : <CompositionEditor counts={state.roleCounts} onChange={setRoleCounts} />}
      </div>
      <TeamResult plan={plan} arena={state.arena} bandSize={state.bandSize} />
      <RosterList
        roster={state.roster} plan={plan} arena={state.arena} bandSize={state.bandSize}
        onUpdate={updateEntry} onRemove={removeEntry}
      />
      <TeamNotes />
      <Toast toast={toast} actionLabel={t('common.undo')} onAction={undoRemoval} onClose={closeToast} />
    </>
  );
};

export default TeamPage;
