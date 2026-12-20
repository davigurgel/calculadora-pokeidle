import type { Entry, Mode } from '../../utils/types';
import Ranking from '../Ranking/Ranking';
import ResultsTable from '../ResultsTable/ResultsTable';
import Verdict from '../Verdict/Verdict';
import styles from './Results.module.css';

type ResultsProps = {
  entries: Entry[];
  bestIndex: number;
  usePvp: boolean;
  mode: Mode;
  level: number;
};

const Results = ({ entries, bestIndex, usePvp, mode, level }: ResultsProps) => {
  if (!entries.length) return <p className={styles.hint}>Cole ao menos uma ficha para ver os números.</p>;
  if (mode === 'igual' && level <= 0) return <p className={styles.hint}>Informe o nível de comparação.</p>;
  return (
    <>
      <Verdict entries={entries} bestIndex={bestIndex} mode={mode} />
      <Ranking entries={entries} bestIndex={bestIndex} usePvp={usePvp} />
      <ResultsTable entries={entries} bestIndex={bestIndex} />
    </>
  );
};

export default Results;
