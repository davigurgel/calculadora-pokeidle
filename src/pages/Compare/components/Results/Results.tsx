import { useTranslation } from 'react-i18next';
import type { Arena, Entry, LevelMode } from '../../../../utils/types';
import Ranking from '../Ranking/Ranking';
import ResultsTable from '../ResultsTable/ResultsTable';
import Verdict from '../Verdict/Verdict';
import styles from './Results.module.css';

type ResultsProps = {
  entries: Entry[];
  bestIndex: number;
  arena: Arena;
  levelMode: LevelMode;
  level: number;
};

const Results = ({ entries, bestIndex, arena, levelMode, level }: ResultsProps) => {
  const { t } = useTranslation();
  if (!entries.length) return <p className={styles.hint}>{t('compare.hintPaste')}</p>;
  if (levelMode === 'igual' && level <= 0) return <p className={styles.hint}>{t('compare.hintLevel')}</p>;
  return (
    <>
      <Verdict entries={entries} bestIndex={bestIndex} arena={arena} />
      <Ranking entries={entries} bestIndex={bestIndex} arena={arena} />
      <ResultsTable entries={entries} bestIndex={bestIndex} />
    </>
  );
};

export default Results;
