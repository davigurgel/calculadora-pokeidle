import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  buildTeamSheets, mergeRoster, parseTeamSheets, replaceTeam, sheetFileName,
} from '../../utils/spreadsheet';
import { cleanLayout, layoutFromPlan, loadBoard, saveBoard } from '../../utils/board';
import type { BoardLayout } from '../../utils/board';
import { isBoardArena, planPositions } from '../../utils/positioning';
import { browserStorage, loadTeam, saveTeam } from '../../utils/storage';
import {
  buildTeamPlan, candidateLabel, createRosterEntry, removeRosterEntry, restoreRosterEntry, updateRosterEntry,
} from '../../utils/team';
import type {
  Arena, RoleCounts, RosterEntry, SheetImport, TeamState, ToastData, UndoAction,
} from '../../utils/types';
import ArenaSelect from './components/ArenaSelect/ArenaSelect';
import BoardPlayground from './components/BoardPlayground/BoardPlayground';
import BandSizeField from './components/BandSizeField/BandSizeField';
import CompositionEditor from './components/CompositionEditor/CompositionEditor';
import ImportDialog from './components/ImportDialog/ImportDialog';
import Modal from '../../components/Modal/Modal';
import PositionBoard from './components/PositionBoard/PositionBoard';
import PlusIcon from '../../components/PlusIcon/PlusIcon';
import RosterForm from './components/RosterForm/RosterForm';
import RosterList from './components/RosterList/RosterList';
import SheetActions from './components/SheetActions/SheetActions';
import TeamNotes from './components/TeamNotes/TeamNotes';
import TeamResult from './components/TeamResult/TeamResult';
import Toast from '../../components/Toast/Toast';
import UploadIcon from '../../components/UploadIcon/UploadIcon';
import styles from './TeamPage.module.css';

type ImportMode = 'replace' | 'merge';
type ValidImport = Extract<SheetImport, { ok: true }>;

const TeamPage = () => {
  const { t } = useTranslation();
  const [state, setState] = useState<TeamState>(() => loadTeam(browserStorage()));
  const [saved, setSaved] = useState(true);
  // Só a última remoção ou importação pode ser desfeita: uma nova ação troca o aviso.
  const [undo, setUndo] = useState<UndoAction | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [adding, setAdding] = useState(false);
  const [pendingImport, setPendingImport] = useState<ValidImport | null>(null);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [sheetBusy, setSheetBusy] = useState(false);
  // A montagem livre do tabuleiro fica salva à parte: ela não entra na planilha nem no time.
  const [board, setBoard] = useState<BoardLayout>(() => loadBoard(browserStorage()));
  const [boardOpen, setBoardOpen] = useState(false);
  useEffect(() => setSaved(saveTeam(state, browserStorage())), [state]);
  useEffect(() => {
    saveBoard(board, browserStorage());
  }, [board]);

  const plan = useMemo(
    () => buildTeamPlan(state.roster, state.roleCounts, state.arena, state.bandSize),
    [state.roster, state.roleCounts, state.arena, state.bandSize],
  );

  const teamCandidates = useMemo(() => plan.team.map((member) => member.candidate), [plan.team]);
  // Só quem pode lutar nesta arena fica no tabuleiro (no Showdown, a regra do torneio barra alguns).
  const boardLayout = useMemo(() => cleanLayout(
    board,
    plan.candidates.filter((candidate) => candidate.blockers.length === 0).map((candidate) => candidate.entry.id),
  ), [board, plan.candidates]);
  // Na primeira vez, o tabuleiro começa pela sugestão; depois, abre como foi deixado.
  const openBoard = () => {
    if (Object.keys(boardLayout).length === 0) setBoard(layoutFromPlan(planPositions(teamCandidates, state.arena)));
    setBoardOpen(true);
  };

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
    setUndo({ kind: 'remove', removed: { entry: state.roster[index], index, label } });
    setToast({ id: Date.now(), title: label, message: t('team.list.removed') });
    setState((current) => ({ ...current, roster: removeRosterEntry(current.roster, id) }));
  };
  const closeToast = () => {
    setToast(null);
    setUndo(null);
  };
  const undoLast = () => {
    if (undo?.kind === 'remove') {
      const { entry, index } = undo.removed;
      setState((current) => ({ ...current, roster: restoreRosterEntry(current.roster, entry, index) }));
    }
    if (undo?.kind === 'import') setState(undo.previous);
    closeToast();
  };
  const setArena = (arena: Arena) => setState((current) => ({ ...current, arena }));
  const setRoleCounts = (roleCounts: RoleCounts) => setState((current) => ({ ...current, roleCounts }));
  const setBandSize = (bandSize: number) => setState((current) => ({ ...current, bandSize }));

  // As bibliotecas da planilha só são baixadas no primeiro clique: o site abre sem esse peso.
  const exportSheet = async () => {
    setSheetError(null);
    setSheetBusy(true);
    try {
      const { default: writeXlsxFile } = await import('write-excel-file/browser');
      await writeXlsxFile(buildTeamSheets(state, plan.candidates, t))
        .toFile(sheetFileName(t('team.sheet.fileName'), new Date()));
    } catch {
      setSheetError(t('team.sheet.errors.export'));
    } finally {
      setSheetBusy(false);
    }
  };

  const applyImport = (mode: ImportMode, result: ValidImport) => {
    const merged = mergeRoster(state.roster, result.entries);
    const next = mode === 'replace' ? replaceTeam(result.entries, result.settings) : { ...state, roster: merged.roster };
    const added = mode === 'replace' ? result.entries.length : merged.added;
    const duplicates = result.duplicates + (mode === 'merge' ? merged.duplicates : 0);
    const details = [
      t(mode === 'replace' ? 'team.sheet.replaced' : 'team.sheet.merged'),
      duplicates > 0 ? t('team.sheet.duplicates', { count: duplicates }) : '',
      result.invalid > 0 ? t('team.sheet.invalid', { count: result.invalid }) : '',
    ];
    setUndo({ kind: 'import', previous: state });
    setToast({
      id: Date.now(),
      title: t('team.sheet.imported', { count: added }),
      message: details.filter(Boolean).join(' '),
    });
    setState(next);
    setPendingImport(null);
  };

  const importSheet = async (file: File) => {
    setSheetError(null);
    setSheetBusy(true);
    try {
      const { default: readXlsxFile } = await import('read-excel-file/browser');
      const result = parseTeamSheets(await readXlsxFile(file));
      if (!result.ok) setSheetError(t(`team.sheet.errors.${result.reason}`));
      else if (state.roster.length === 0) applyImport('replace', result);
      else setPendingImport(result);
    } catch {
      setSheetError(t('team.sheet.errors.unreadable'));
    } finally {
      setSheetBusy(false);
    }
  };

  const isHunt = state.arena === 'hunt';
  const importToast = undo?.kind === 'import';

  return (
    <>
      <p className={styles.intro}>{t('team.intro')}</p>
      {!saved && <p className={styles.warning}>{t('team.notSaved')}</p>}
      <div className={styles.actions}>
        <SheetActions
          canExport={state.roster.length > 0} busy={sheetBusy} onExport={exportSheet} onImport={importSheet}
        />
        <button type="button" className={styles.addButton} onClick={() => setAdding(true)}>
          <PlusIcon size={18} />
          {t('team.add')}
        </button>
      </div>
      {sheetError && <p className={styles.warning} role="alert">{sheetError}</p>}
      <Modal open={adding} title={t('team.add')} onClose={() => setAdding(false)}>
        <RosterForm onAdd={addEntry} onCancel={() => setAdding(false)} />
      </Modal>
      <Modal open={boardOpen} title={t('team.board.open')} onClose={() => setBoardOpen(false)} wide>
        <BoardPlayground
          candidates={plan.candidates} team={teamCandidates} arena={state.arena}
          layout={boardLayout} onChange={setBoard}
        />
      </Modal>
      <ImportDialog
        open={pendingImport !== null}
        count={pendingImport?.entries.length ?? 0}
        current={state.roster.length}
        onReplace={() => pendingImport && applyImport('replace', pendingImport)}
        onMerge={() => pendingImport && applyImport('merge', pendingImport)}
        onCancel={() => setPendingImport(null)}
      />
      <div className={styles.settings}>
        <ArenaSelect label={t('team.arena')} arena={state.arena} onChange={setArena} />
        {isHunt
          ? <BandSizeField bandSize={state.bandSize} onChange={setBandSize} />
          : <CompositionEditor counts={state.roleCounts} onChange={setRoleCounts} />}
      </div>
      <TeamResult plan={plan} arena={state.arena} bandSize={state.bandSize} />
      {isBoardArena(state.arena) && teamCandidates.length > 0 && (
        <PositionBoard team={teamCandidates} arena={state.arena} onOpenBoard={openBoard} />
      )}
      <RosterList
        roster={state.roster} plan={plan} arena={state.arena} bandSize={state.bandSize}
        onUpdate={updateEntry} onRemove={removeEntry}
      />
      <TeamNotes />
      <Toast
        toast={toast} actionLabel={t('common.undo')} onAction={undoLast} onClose={closeToast}
        icon={importToast ? <UploadIcon /> : undefined} tone={importToast ? 'accent' : 'danger'}
      />
    </>
  );
};

export default TeamPage;
