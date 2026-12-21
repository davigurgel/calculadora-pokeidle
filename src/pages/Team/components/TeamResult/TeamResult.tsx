import { useId, useState } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { ROLE_LABELS, TEAM_SIZE, candidateLabel, huntScoreDetail, outOfRoleText, rangeLabel } from '../../../../utils/team';
import { pokemonTypes } from '../../../../utils/typeChart';
import type { Arena, TeamMember, TeamPlan } from '../../../../utils/types';
import { arenaLevel } from '../../../../utils/utils';
import ChevronIcon from '../../../../components/ChevronIcon/ChevronIcon';
import InfoTooltip from '../../../../components/InfoTooltip/InfoTooltip';
import PokemonDetails from '../../../../components/PokemonDetails/PokemonDetails';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import TeamPokemonName from '../TeamPokemonName/TeamPokemonName';
import TypeBadge from '../../../../components/TypeBadge/TypeBadge';
import EstimatedPower from '../EstimatedPower/EstimatedPower';
import styles from './TeamResult.module.css';

type TeamResultProps = {
  plan: TeamPlan;
  arena: Arena;
  bandSize: number;
};

type MemberRowProps = {
  member: TeamMember;
  arena: Arena;
  bandSize: number;
};

const slotLabel = (member: TeamMember, translate: TFunction): string =>
  member.slot === 'livre' ? translate('team.freeSlot') : ROLE_LABELS[member.slot];

const levelText = (level: number, arena: Arena, translate: TFunction): string => {
  const fighting = arenaLevel(arena, level);
  const base = translate('common.levelShort', { level });
  return Math.round(fighting) === Math.round(level) ? base : translate('team.result.fightsAs', { level: base, fighting });
};

const MemberRow = ({ member, arena, bandSize }: MemberRowProps) => {
  const { t } = useTranslation();
  const { candidate } = member;
  const scoreDetail = huntScoreDetail(candidate, arena, bandSize, t);
  const types = pokemonTypes(candidate.pokemon.types);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const name = candidateLabel(candidate);
  // Z-Move e AoE vêm das caixas da lista, que podem ter sido mudadas depois de colar a ficha.
  const pokemon = { ...candidate.pokemon, zMove: candidate.entry.zMove, aoe: candidate.entry.aoe };
  return (
    <li className={member.outOfRole ? `${styles.member} ${styles.outOfRole}` : styles.member}>
      <div className={styles.row}>
        <span className={styles.slot}>
          {arena === 'hunt' ? t('team.hunter') : slotLabel(member, t)}
          {member.outOfRole && <InfoTooltip label={t('team.result.outOfRoleLabel')} text={outOfRoleText(member, t)} />}
        </span>
        <span className={styles.sprite}><PokemonSprite pokemon={candidate.pokemon} /></span>
        <div className={styles.body}>
          <div className={styles.title}>
            <TeamPokemonName candidate={candidate} />
            {types.length > 0 && (
              <span className={styles.types} aria-label={t('types.label')}>
                {types.map((type) => <TypeBadge key={type} type={type} />)}
              </span>
            )}
          </div>
          <p className={styles.details}>
            {ROLE_LABELS[candidate.role]} · {rangeLabel(candidate.range, t)} · {levelText(candidate.level, arena, t)}
          </p>
          {scoreDetail && <p className={styles.score}>{scoreDetail}</p>}
        </div>
        <EstimatedPower power={candidate.power} className={styles.power} />
        <button
          type="button" className={styles.toggle} aria-expanded={open} aria-controls={panelId}
          aria-label={t(open ? 'team.result.hideDetails' : 'team.result.showDetails', { name })}
          onClick={() => setOpen((current) => !current)}
        >
          <span className={styles.toggleText}>{t('team.result.details')}</span>
          <ChevronIcon size={18} className={open ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron} />
        </button>
      </div>
      <div id={panelId} className={styles.panel} hidden={!open}>
        {open && <PokemonDetails pokemon={pokemon} showPower={false} />}
      </div>
    </li>
  );
};

const TeamResult = ({ plan, arena, bandSize }: TeamResultProps) => {
  const { t } = useTranslation();
  if (plan.candidates.length === 0) {
    return <p className={styles.hint}>{t('team.result.empty')}</p>;
  }
  const isHunt = arena === 'hunt';
  const missing = TEAM_SIZE - plan.team.length;
  return (
    <section className={styles.result}>
      <h2 className={styles.heading}>
        {isHunt ? t('team.result.huntHeading') : t('team.result.heading', { where: t(`arenas.${arena}.where`) })}
      </h2>
      <p className={styles.caption}>{isHunt ? t('team.result.huntCaption') : t('team.result.caption')}</p>
      <ol className={styles.list}>
        {plan.team.map((member) => (
          <MemberRow key={member.candidate.entry.id} member={member} arena={arena} bandSize={bandSize} />
        ))}
      </ol>
      {!isHunt && missing > 0 && (
        <p className={styles.warning}>{t('team.result.missing', { count: missing, size: TEAM_SIZE })}</p>
      )}
    </section>
  );
};

export default TeamResult;
