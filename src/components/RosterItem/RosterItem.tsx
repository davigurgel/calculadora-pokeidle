import { useEffect, useState } from 'react';
import { ROLES, ROLE_LABELS, adviceText, candidateLabel, huntScoreDetail, rangeLabel, suggestRole } from '../../utils/team';
import type { Advice, Arena, Role, RosterEntry, TeamCandidate } from '../../utils/types';
import { formatNumber } from '../../utils/utils';
import { parseInteger } from '../../utils/xp';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import PokemonSprite from '../PokemonSprite/PokemonSprite';
import TeamPokemonName from '../TeamPokemonName/TeamPokemonName';
import TrashIcon from '../TrashIcon/TrashIcon';
import styles from './RosterItem.module.css';

type RosterItemProps = {
  entry: RosterEntry;
  candidate: TeamCandidate | null;
  advice: Advice | undefined;
  arena: Arena;
  bandSize: number;
  onUpdate: (patch: Partial<RosterEntry>) => void;
  onRemove: () => void;
};

const ADVICE_CLASSES: Record<Advice['kind'], string> = {
  inTeam: styles.inTeam,
  enters: styles.enters,
  blocked: styles.blocked,
  never: styles.blocked,
};

const RosterItem = ({ entry, candidate, advice, arena, bandSize, onUpdate, onRemove }: RosterItemProps) => {
  // O campo guarda o que foi digitado; o nível só muda quando o número é válido.
  const [levelDraft, setLevelDraft] = useState(String(entry.level));
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  useEffect(() => setLevelDraft(String(entry.level)), [entry.level]);

  const changeLevel = (value: string) => {
    setLevelDraft(value);
    const level = parseInteger(value);
    if (level >= 1) onUpdate({ level });
  };

  const label = candidate ? candidateLabel(candidate) : 'esta ficha';
  const removeButton = (
    <>
      <button
        type="button" className={styles.remove} aria-label={`Remover ${label} da lista`} title="Remover da lista"
        onClick={() => setConfirmingRemoval(true)}
      >
        <TrashIcon />
      </button>
      <ConfirmDialog
        open={confirmingRemoval}
        title="Remover da lista?"
        message={`${label} sai da sua lista. Logo depois, um aviso deixa desfazer por alguns segundos.`}
        confirmLabel="Remover"
        onConfirm={() => {
          setConfirmingRemoval(false);
          onRemove();
        }}
        onCancel={() => setConfirmingRemoval(false)}
      />
    </>
  );

  if (!candidate) {
    return (
      <li className={styles.item}>
        <div className={styles.header}>
          <span className={styles.blocked}>Não consegui ler esta ficha. Remova e cole de novo.</span>
          {removeButton}
        </div>
      </li>
    );
  }

  const scoreDetail = huntScoreDetail(candidate, arena, bandSize);
  return (
    <li className={styles.item}>
      <div className={styles.withSprite}>
        <PokemonSprite pokemon={candidate.pokemon} />
        <div className={styles.body}>
          <div className={styles.header}>
            <TeamPokemonName candidate={candidate} detail={rangeLabel(candidate.range)} />
            <span className={styles.power}>⚔ {formatNumber(candidate.power)}</span>
            {removeButton}
          </div>
          {scoreDetail && <p className={styles.details}>{scoreDetail}</p>}

          <div className={styles.fields}>
            <label className={styles.field}>Nível
              <input
                className={styles.level} type="text" inputMode="numeric" value={levelDraft}
                onChange={(event) => changeLevel(event.target.value)}
                onBlur={() => setLevelDraft(String(entry.level))}
              />
            </label>
            <label className={styles.field}>Função
              <select
                className={styles.select} value={entry.role ?? ''}
                onChange={(event) => onUpdate({ role: (event.target.value || null) as Role | null })}
              >
                <option value="">Automática ({ROLE_LABELS[suggestRole(candidate.pokemon)]})</option>
                {ROLES.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
              </select>
            </label>
            <label className={styles.field}>Identificação
              <input
                className={styles.tag} type="text" maxLength={24} value={entry.tag}
                onChange={(event) => onUpdate({ tag: event.target.value })}
              />
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={entry.zMove} onChange={(event) => onUpdate({ zMove: event.target.checked })} />
              Z-Move
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={entry.aoe} onChange={(event) => onUpdate({ aoe: event.target.checked })} />
              TM AoE
            </label>
          </div>

          {advice && <p className={`${styles.advice} ${ADVICE_CLASSES[advice.kind]}`}>{adviceText(advice, candidate, arena)}</p>}
        </div>
      </div>
    </li>
  );
};

export default RosterItem;
