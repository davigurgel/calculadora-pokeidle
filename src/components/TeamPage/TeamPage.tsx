import { useEffect, useMemo, useState } from 'react';
import { browserStorage, loadTeam, saveTeam } from '../../utils/storage';
import {
  buildTeamPlan, candidateLabel, createRosterEntry, removeRosterEntry, restoreRosterEntry, updateRosterEntry,
} from '../../utils/team';
import type { Arena, RemovedEntry, RoleCounts, RosterEntry, TeamState, ToastData } from '../../utils/types';
import ArenaSelect from '../ArenaSelect/ArenaSelect';
import BandSizeField from '../BandSizeField/BandSizeField';
import CompositionEditor from '../CompositionEditor/CompositionEditor';
import RosterForm from '../RosterForm/RosterForm';
import RosterList from '../RosterList/RosterList';
import TeamNotes from '../TeamNotes/TeamNotes';
import TeamResult from '../TeamResult/TeamResult';
import Toast from '../Toast/Toast';
import styles from './TeamPage.module.css';

const TeamPage = () => {
  const [state, setState] = useState<TeamState>(() => loadTeam(browserStorage()));
  const [saved, setSaved] = useState(true);
  // Só a última remoção pode ser desfeita: uma nova remoção troca o aviso.
  const [removed, setRemoved] = useState<RemovedEntry | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  useEffect(() => setSaved(saveTeam(state, browserStorage())), [state]);

  const plan = useMemo(
    () => buildTeamPlan(state.roster, state.roleCounts, state.arena, state.bandSize),
    [state.roster, state.roleCounts, state.arena, state.bandSize],
  );

  const addEntry = (text: string, tag: string): string | null => {
    const result = createRosterEntry(text, tag, state.roster);
    if (!result.ok) return result.message;
    setState((current) => ({ ...current, roster: [...current.roster, result.entry] }));
    return null;
  };
  const updateEntry = (id: string, patch: Partial<RosterEntry>) =>
    setState((current) => ({ ...current, roster: updateRosterEntry(current.roster, id, patch) }));
  const removeEntry = (id: string) => {
    const index = state.roster.findIndex((entry) => entry.id === id);
    if (index < 0) return;
    const candidate = plan.candidates.find((item) => item.entry.id === id);
    const label = candidate ? candidateLabel(candidate) : 'A ficha';
    setRemoved({ entry: state.roster[index], index, label });
    setToast({ id: Date.now(), title: label, message: 'saiu da lista.' });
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
      <p className={styles.intro}>
        Cadastre os seus pokemon colando a ficha de cada um. O site monta o time de 5 pela composição que você escolher
        e diz que nível cada um precisa para entrar. Na hunt, onde só o pokemon ativo luta, ele aponta o melhor
        caçador.
      </p>
      {!saved && (
        <p className={styles.warning}>
          Este navegador não deixou salvar: a lista vale só enquanto a página estiver aberta.
        </p>
      )}
      <RosterForm onAdd={addEntry} />
      <div className={styles.settings}>
        <ArenaSelect label="Onde o time vai lutar" arena={state.arena} onChange={setArena} />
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
      <Toast toast={toast} actionLabel="Desfazer" onAction={undoRemoval} onClose={closeToast} />
    </>
  );
};

export default TeamPage;
