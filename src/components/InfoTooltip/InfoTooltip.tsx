import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import InfoIcon from '../InfoIcon/InfoIcon';
import styles from './InfoTooltip.module.css';

type InfoTooltipProps = {
  text: string;
  label?: string;
};

// Ícone de informação com um balão que abre no hover e no foco do teclado.
const InfoTooltip = ({ text, label }: InfoTooltipProps) => {
  const { t } = useTranslation();
  const tooltipId = useId();
  return (
    <span className={styles.wrapper}>
      <button type="button" className={styles.trigger} aria-label={label ?? t('common.moreInfo')} aria-describedby={tooltipId}>
        <InfoIcon size={15} />
      </button>
      <span id={tooltipId} role="tooltip" className={styles.tooltip}>{text}</span>
    </span>
  );
};

export default InfoTooltip;
