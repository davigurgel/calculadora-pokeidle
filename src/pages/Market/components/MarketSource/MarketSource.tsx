import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useMarketIndex } from '../../../../hooks/useSpeciesMarket';
import { useLocale } from '../../../../i18n/useLocale';
import styles from './MarketSource.module.css';

const DATA_REPO_URL = 'https://github.com/davigurgel/pokeidle-mercado-dados';

type RepoLinkProps = {
  children?: ReactNode; // o texto do link vem da tradução, pelo Trans
};

const RepoLink = ({ children }: RepoLinkProps) => (
  <a className={styles.link} href={DATA_REPO_URL} target="_blank" rel="noopener noreferrer">{children}</a>
);

// De onde vêm as vendas e quando foram atualizadas pela última vez.
const MarketSource = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  const { state, retry } = useMarketIndex();
  return (
    <div className={styles.source}>
      {state.status === 'loading' && <p className={styles.line}>{t('market.data.loading')}</p>}
      {state.status === 'error' && (
        <p className={styles.error}>
          {t('market.data.error')}
          {' '}
          <button type="button" className={styles.retry} onClick={retry}>{t('market.data.retry')}</button>
        </p>
      )}
      {state.status === 'ready' && (
        <p className={styles.line}>
          {t('market.data.updated', {
            date: new Date(state.index.atualizadoEm).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' }),
            species: Object.keys(state.index.pokemon).length,
            items: Object.keys(state.index.itens).length,
          })}
        </p>
      )}
      <p className={styles.line}><Trans i18nKey="market.data.source" components={{ repo: <RepoLink /> }} /></p>
    </div>
  );
};

export default MarketSource;
