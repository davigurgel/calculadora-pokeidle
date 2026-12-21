import { useTranslation } from 'react-i18next';
import styles from './XpNotes.module.css';

const XpNotes = () => {
  const { t } = useTranslation();
  const paragraphs = t('xp.notes', { returnObjects: true });
  return (
    <div className={styles.notes}>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
};

export default XpNotes;
