import { useTranslation } from 'react-i18next';
import { useMarketData } from '../../hooks/useMarketData';
import MarketEvaluator from '../MarketEvaluator/MarketEvaluator';
import MarketFiles from '../MarketFiles/MarketFiles';
import styles from './MarketPage.module.css';

const MarketPage = () => {
  const { t } = useTranslation();
  const data = useMarketData();
  return (
    <>
      <p className={styles.intro}>{t('market.intro')}</p>
      <MarketFiles data={data} />
      <MarketEvaluator data={data} />
    </>
  );
};

export default MarketPage;
