import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ROLES, ROLE_LABELS, adviceText, candidateLabel, huntScoreDetail, rangeLabel, suggestRole } from '../../../../utils/team';
import type { Advice, Arena, Role, RosterEntry, TeamCandidate } from '../../../../utils/types';
import { pokemonTypes } from '../../../../utils/typeChart';
import { parseInteger } from '../../../../utils/xp';
import ConfirmDialog from '../../../../components/ConfirmDialog/ConfirmDialog';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import TeamPokemonName from '../TeamPokemonName/TeamPokemonName';
import TrashIcon from '../../../../components/TrashIcon/TrashIcon';
import TypeBadge from '../../../../components/TypeBadge/TypeBadge';
import TypeMatchups from '../../../../components/TypeMatchups/TypeMatchups';
import EstimatedPower from '../EstimatedPower/EstimatedPower';
import MarketWorth from '../MarketWorth/MarketWorth';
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
  const { t } = useTranslation();
  // O campo guarda o que foi digitado; o nível só muda quando o número é válido.
  const [levelDraft, setLevelDraft] = useState(String(entry.level));
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  useEffect(() => setLevelDraft(String(entry.level)), [entry.level]);

  const changeLevel = (value: string) => {
    setLevelDraft(value);
    const level = parseInteger(value);
    if (level >= 1) onUpdate({ level });
  };

  const label = candidate ? candidateLabel(candidate) : t('team.list.thisFicha');
  const removeButton = (
    <>
      <button
        type="button" className={styles.remove} aria-label={t('team.list.removeLabel', { name: label })} title={t('team.list.removeTitle')}
        onClick={() => setConfirmingRemoval(true)}
      >
        <TrashIcon />
      </button>
      <ConfirmDialog
        open={confirmingRemoval}
        title={t('team.list.confirmTitle')}
        message={t('team.list.confirmMessage', { name: label })}
        confirmLabel={t('common.remove')}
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
          <span className={styles.blocked}>{t('team.list.unreadable')}</span>
          {removeButton}
        </div>
      </li>
    );
  }

  const scoreDetail = huntScoreDetail(candidate, arena, bandSize, t);
  const types = pokemonTypes(candidate.pokemon.types);
  return (
    <li className={styles.item}>
      <div className={styles.withSprite}>
        <PokemonSprite pokemon={candidate.pokemon} />
        <div className={styles.body}>
          <div className={styles.header}>
            <div className={styles.title}>
              <TeamPokemonName candidate={candidate} />
              <span className={styles.range}>{rangeLabel(candidate.range, t)}</span>
            </div>
            <EstimatedPower power={candidate.power} className={styles.power} />
            {removeButton}
          </div>
          {types.length > 0 && (
            <div className={styles.types} aria-label={t('types.label')}>
              {types.map((type) => <TypeBadge key={type} type={type} />)}
            </div>
          )}
          {scoreDetail && <p className={styles.details}>{scoreDetail}</p>}
          <MarketWorth pokemon={candidate.pokemon} level={entry.level} zMove={entry.zMove} aoe={entry.aoe} />

          <div className={styles.fields}>
            <label className={styles.field}>{t('common.level')}
              <input
                className={styles.level} type="text" inputMode="numeric" value={levelDraft}
                onChange={(event) => changeLevel(event.target.value)}
                onBlur={() => setLevelDraft(String(entry.level))}
              />
            </label>
            <label className={styles.field}>{t('team.list.role')}
              <select
                className={styles.select} value={entry.role ?? ''}
                onChange={(event) => onUpdate({ role: (event.target.value || null) as Role | null })}
              >
                <option value="">{t('team.list.automatic', { role: ROLE_LABELS[suggestRole(candidate.pokemon)] })}</option>
                {ROLES.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
              </select>
            </label>
            <label className={`${styles.field} ${styles.tagField}`}>{t('common.tag')}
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
              {t('team.list.aoe')}
            </label>
          </div>

          {advice && <p className={`${styles.advice} ${ADVICE_CLASSES[advice.kind]}`}>{adviceText(advice, candidate, arena, t)}</p>}
          <div className={styles.matchups}>
            <TypeMatchups types={types} />
          </div>
        </div>
      </div>
    </li>
  );
};

export default RosterItem;
