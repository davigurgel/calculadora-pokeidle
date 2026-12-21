import { useTranslation } from 'react-i18next';
import { useLocale } from '../../../../i18n/useLocale';
import type { TeamCandidate } from '../../../../utils/types';
import { formatGrade, gradeBand } from '../../../../utils/utils';
import OutlandBadge from '../../../../components/OutlandBadge/OutlandBadge';
import styles from './TeamPokemonName.module.css';

type TeamPokemonNameProps = {
  candidate: TeamCandidate;
};

// "Nome - Nota", com a nota na cor da faixa dela, como no jogo.
const TeamPokemonName = ({ candidate }: TeamPokemonNameProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const { grade } = candidate.pokemon;

  return (
    <span className={styles.name}>
      {candidate.pokemon.name}
      {candidate.pokemon.shiny ? ' ✨' : ''}
      <OutlandBadge dexNumber={candidate.pokemon.dexNumber} />
      {grade !== null && (
        <>
          {' - '}
          <span className={styles.grade} style={{ color: `var(--grade-${gradeBand(grade)})` }} title={t('team.grade')}>
            {formatGrade(grade, locale)}
          </span>
        </>
      )}
      {candidate.entry.tag && <span className={styles.tag}>{candidate.entry.tag}</span>}
      {candidate.entry.zMove && <span className={styles.badge}>Z-Move</span>}
      {candidate.entry.aoe && <span className={styles.badge}>AoE</span>}
    </span>
  );
};

export default TeamPokemonName;
