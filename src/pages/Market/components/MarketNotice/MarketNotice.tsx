import { useTranslation } from 'react-i18next';
import InfoIcon from '../../../../components/InfoIcon/InfoIcon';
import styles from './MarketNotice.module.css';

// Aviso no topo da aba: o Mercado ainda está sendo construído e os preços mudam conforme entram mais vendas.
const MarketNotice = () => {
  const { t } = useTranslation();
  return (
    <div className={styles.notice} role="note">
      <span className={styles.icon}><InfoIcon size={18} /></span>
      <p className={styles.text}>
        <strong>{t('market.notice.title')}</strong>
        {' '}
        {t('market.notice.text')}
      </p>
    </div>
  );
};

export default MarketNotice;
