import { useEffect, useMemo, useState } from 'react';
import { browserStorage, loadTeam, saveTeam } from '../../utils/storage';
import { buildTeamPlan, createRosterEntry, removeRosterEntry, updateRosterEntry } from '../../utils/team';
import type { Arena, RoleCounts, RosterEntry, TeamState } from '../../utils/types';
import ArenaSelect from '../ArenaSelect/ArenaSelect';
import CompositionEditor from '../CompositionEditor/CompositionEditor';
import RosterForm from '../RosterForm/RosterForm';
import RosterList from '../RosterList/RosterList';
import TeamNotes from '../TeamNotes/TeamNotes';
import TeamResult from '../TeamResult/TeamResult';
import styles from './TeamPage.module.css';

const TeamPage = () => {
  const [state, setState] = useState<TeamState>(() => loadTeam(browserStorage()));
  const [saved, setSaved] = useState(true);
  useEffect(() => setSaved(saveTeam(state, browserStorage())), [state]);

  const plan = useMemo(
    () => buildTeamPlan(state.roster, state.roleCounts, state.arena),
    [state.roster, state.roleCounts, state.arena],
  );

  const addEntry = (text: string, tag: string): string | null => {
    const result = createRosterEntry(text, tag, state.roster);
    if (!result.ok) return result.message;
    setState((current) => ({ ...current, roster: [...current.roster, result.entry] }));
    return null;
  };
  const updateEntry = (id: string, patch: Partial<RosterEntry>) =>
    setState((current) => ({ ...current, roster: updateRosterEntry(current.roster, id, patch) }));
  const removeEntry = (id: string) =>
    setState((current) => ({ ...current, roster: removeRosterEntry(current.roster, id) }));
  const setArena = (arena: Arena) => setState((current) => ({ ...current, arena }));
  const setRoleCounts = (roleCounts: RoleCounts) => setState((current) => ({ ...current, roleCounts }));

  return (
    <>
      <p className={styles.intro}>
        Cadastre os seus pokemon colando a ficha de cada um. O site monta o time de 5 pela composição que você escolher
        e diz que nível cada um precisa para entrar.
      </p>
      {!saved && (
        <p className={styles.warning}>
          Este navegador não deixou salvar: a lista vale só enquanto a página estiver aberta.
        </p>
      )}
      <RosterForm onAdd={addEntry} />
      <div className={styles.settings}>
        <ArenaSelect label="Onde o time vai lutar" arena={state.arena} onChange={setArena} />
        <CompositionEditor counts={state.roleCounts} onChange={setRoleCounts} />
      </div>
      <TeamResult plan={plan} arena={state.arena} />
      <RosterList
        roster={state.roster} plan={plan} arena={state.arena}
        onUpdate={updateEntry} onRemove={removeEntry}
      />
      <TeamNotes />
    </>
  );
};

export default TeamPage;
