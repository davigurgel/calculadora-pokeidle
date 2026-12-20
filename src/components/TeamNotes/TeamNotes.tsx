import { useTranslation } from 'react-i18next';
import styles from './TeamNotes.module.css';

const TeamNotes = () => {
  const { t } = useTranslation();
  const paragraphs = t('team.notes', { returnObjects: true });
  return (
    <div className={styles.notes}>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
};

export default TeamNotes;
