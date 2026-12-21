import { useTranslation } from 'react-i18next';
import { useMarketSales } from '../../hooks/useMarketSales';
import MarketData from '../MarketData/MarketData';
import MarketEvaluator from '../MarketEvaluator/MarketEvaluator';
import styles from './MarketPage.module.css';

const MarketPage = () => {
  const { t } = useTranslation();
  const sales = useMarketSales();
  return (
    <>
      <p className={styles.intro}>{t('market.intro')}</p>
      <MarketData sales={sales} />
      <MarketEvaluator sales={sales} />
    </>
  );
};

export default MarketPage;
