import { FREE_SLOT_LABEL, ROLE_LABELS, TEAM_SIZE, huntScoreDetail, outOfRoleText, rangeLabel } from '../../utils/team';
import type { Arena, TeamMember, TeamPlan } from '../../utils/types';
import { ARENAS, arenaLevel, formatNumber } from '../../utils/utils';
import InfoTooltip from '../InfoTooltip/InfoTooltip';
import PokemonSprite from '../PokemonSprite/PokemonSprite';
import TeamPokemonName from '../TeamPokemonName/TeamPokemonName';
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

const slotLabel = (member: TeamMember): string =>
  member.slot === 'livre' ? FREE_SLOT_LABEL : ROLE_LABELS[member.slot];

const levelText = (level: number, arena: Arena): string => {
  const fighting = arenaLevel(arena, level);
  const base = `Nv ${formatNumber(level)}`;
  return Math.round(fighting) === Math.round(level) ? base : `${base}, luta como ${formatNumber(fighting)}`;
};

const MemberRow = ({ member, arena, bandSize }: MemberRowProps) => {
  const { candidate } = member;
  const scoreDetail = huntScoreDetail(candidate, arena, bandSize);
  return (
    <li className={member.outOfRole ? `${styles.member} ${styles.outOfRole}` : styles.member}>
      <span className={styles.slot}>
        {arena === 'hunt' ? 'Caçador' : slotLabel(member)}
        {member.outOfRole && <InfoTooltip label="Por que fora da função?" text={outOfRoleText(member)} />}
      </span>
      <PokemonSprite pokemon={candidate.pokemon} />
      <div className={styles.body}>
        <TeamPokemonName candidate={candidate} />
        <p className={styles.details}>
          {ROLE_LABELS[candidate.role]} · {rangeLabel(candidate.range)} · {levelText(candidate.level, arena)}
        </p>
        {scoreDetail && <p className={styles.score}>{scoreDetail}</p>}
      </div>
      <span className={styles.power}>⚔ {formatNumber(candidate.power)}</span>
    </li>
  );
};

const TeamResult = ({ plan, arena, bandSize }: TeamResultProps) => {
  if (plan.candidates.length === 0) {
    return <p className={styles.hint}>Adicione pokemon à lista para montar o time.</p>;
  }
  const isHunt = arena === 'hunt';
  const missing = TEAM_SIZE - plan.team.length;
  return (
    <section className={styles.result}>
      <h2 className={styles.heading}>{isHunt ? 'Melhor para a hunt' : `Time sugerido ${ARENAS[arena].where}`}</h2>
      <p className={styles.caption}>
        {isHunt
          ? 'Na hunt só o pokemon ativo luta. Quem tem AoE limpa o bando de uma vez, então o ⚔ dele conta pelo bando inteiro.'
          : 'Poder (⚔) no nível com que cada um luta nesta arena.'}
      </p>
      <ol className={styles.list}>
        {plan.team.map((member) => (
          <MemberRow key={member.candidate.entry.id} member={member} arena={arena} bandSize={bandSize} />
        ))}
      </ol>
      {!isHunt && missing > 0 && (
        <p className={styles.warning}>
          Faltam {missing} pokemon para fechar o time de {TEAM_SIZE}.
        </p>
      )}
    </section>
  );
};

export default TeamResult;
