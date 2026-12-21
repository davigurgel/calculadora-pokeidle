import { useTranslation } from 'react-i18next';
import { isOutlandDex } from '../../utils/outland';
import InfoTooltip from '../InfoTooltip/InfoTooltip';
import OutlandIcon from '../OutlandIcon/OutlandIcon';
import styles from './OutlandBadge.module.css';

type OutlandBadgeProps = {
  dexNumber: number | null;
};

// Ícone ao lado do nome da variante de Outland (faixa #2000 da Pokédex; as Megas, na faixa #3000, não ganham o ícone), com um balão que explica o que ela é.
const OutlandBadge = ({ dexNumber }: OutlandBadgeProps) => {
  const { t } = useTranslation();
  if (!isOutlandDex(dexNumber)) return null;
  return (
    <InfoTooltip
      label={t('common.outlandLabel')} text={t('common.outlandInfo')}
      icon={<OutlandIcon size={15} />} triggerClassName={styles.trigger}
    />
  );
};

export default OutlandBadge;
