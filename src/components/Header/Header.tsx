import { Trans, useTranslation } from 'react-i18next';
import LanguageSelect from '../LanguageSelect/LanguageSelect';
import styles from './Header.module.css';

const GAME_URL = 'https://pokeidle.io/?ref=82DYDX7';

const Header = () => {
  const { t } = useTranslation();
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{t('app.title')}</h1>
        <p className={styles.sub}>
          <Trans
            i18nKey="app.subtitle"
            components={{ game: <a className={styles.link} href={GAME_URL} target="_blank" rel="noopener noreferrer" /> }}
          />
        </p>
      </div>
      <LanguageSelect />
    </header>
  );
};

export default Header;
