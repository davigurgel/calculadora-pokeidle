import { useTranslation } from 'react-i18next';
import MarketEvaluator from './components/MarketEvaluator/MarketEvaluator';
import MarketNotice from './components/MarketNotice/MarketNotice';
import MarketSource from './components/MarketSource/MarketSource';
import styles from './MarketPage.module.css';

// Aba Mercado: o preço de um pokemon pelas vendas que o coletor publica no repositório de dados.
const MarketPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <p className={styles.intro}>{t('market.intro')}</p>
      <MarketNotice />
      <MarketSource />
      <MarketEvaluator />
    </>
  );
};

export default MarketPage;
