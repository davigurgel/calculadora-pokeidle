import { useTranslation } from 'react-i18next';
import styles from './Notes.module.css';

const Notes = () => {
  const { t } = useTranslation();
  const paragraphs = t('compare.notes', { returnObjects: true });
  return (
    <div className={styles.notes}>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
};

export default Notes;
