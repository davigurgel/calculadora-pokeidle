import { useTranslation } from 'react-i18next';
import styles from './EstimatedPower.module.css';

type EstimatedPowerProps = {
  power: number;
  className?: string;
};

// O ⚔ no nível da arena, com o aviso de que é uma estimativa do site e não o poder do card do jogo.
const EstimatedPower = ({ power, className }: EstimatedPowerProps) => {
  const { t } = useTranslation();
  const classes = className ? `${styles.wrap} ${className}` : styles.wrap;

  return (
    <span className={classes} title={t('team.estimatedPowerHint')}>
      <span className={styles.value}>{t('team.estimatedPower', { power })}</span>
      <span className={styles.label}>{t('team.estimatedLabel')}</span>
    </span>
  );
};

export default EstimatedPower;
