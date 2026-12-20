import type { Language } from '../../utils/language';
import styles from './FlagIcon.module.css';

type FlagIconProps = {
  language: Language;
};

// Bandeiras simplificadas em SVG: emoji de bandeira não aparece no Windows (vira "BR", "US"…).
const US_STRIPES = [0, 2, 4, 6, 8, 10, 12];

const FLAGS: Record<Language, JSX.Element> = {
  'pt-BR': (
    <svg viewBox="0 0 20 14" width="20" height="14" aria-hidden="true" focusable="false">
      <rect width="20" height="14" fill="#009c3b" />
      <polygon points="10,1.6 18.4,7 10,12.4 1.6,7" fill="#ffdf00" />
      <circle cx="10" cy="7" r="3.1" fill="#002776" />
    </svg>
  ),
  'en-US': (
    <svg viewBox="0 0 19 13" width="20" height="14" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect width="19" height="13" fill="#ffffff" />
      {US_STRIPES.map((stripe) => <rect key={stripe} y={stripe} width="19" height="1" fill="#b22234" />)}
      <rect width="7.6" height="7" fill="#3c3b6e" />
    </svg>
  ),
  'es-ES': (
    <svg viewBox="0 0 3 2" width="20" height="14" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect width="3" height="2" fill="#aa151b" />
      <rect y="0.5" width="3" height="1" fill="#f1bf00" />
    </svg>
  ),
};

const FlagIcon = ({ language }: FlagIconProps) => <span className={styles.flag}>{FLAGS[language]}</span>;

export default FlagIcon;
