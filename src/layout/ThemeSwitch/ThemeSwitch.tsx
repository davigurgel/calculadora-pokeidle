import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';
import { schemeOf, toggleTheme } from '../../utils/theme';
import MoonIcon from '../../components/MoonIcon/MoonIcon';
import SunIcon from '../../components/SunIcon/SunIcon';
import styles from './ThemeSwitch.module.css';

// Um botão com papel de switch: o leitor de tela anuncia "Modo escuro, ligado/desligado".
const ThemeSwitch = () => {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const dark = schemeOf(theme) === 'dark';

  return (
    <button
      type="button" role="switch" aria-checked={dark} className={styles.switch}
      title={t(dark ? 'theme.toLight' : 'theme.toDark')} onClick={() => setTheme(toggleTheme(theme))}
    >
      <span className={styles.label}>{t('theme.dark')}</span>
      <span className={dark ? `${styles.track} ${styles.on}` : styles.track} aria-hidden="true">
        <span className={styles.thumb}>
          {dark ? <MoonIcon /> : <SunIcon />}
        </span>
      </span>
    </button>
  );
};

export default ThemeSwitch;
