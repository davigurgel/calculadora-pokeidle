import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { marketStore } from '../../hooks/useMarketData';
import { useLocale } from '../../i18n/useLocale';
import { formatSaleDate, importFiles, marketOverview } from '../../utils/market';
import { emptyMarketData } from '../../utils/marketStorage';
import type { FileProblem, ImportReport, ReadFile } from '../../utils/market';
import type { MarketData } from '../../utils/types';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import TrashIcon from '../TrashIcon/TrashIcon';
import UploadIcon from '../UploadIcon/UploadIcon';
import styles from './MarketFiles.module.css';

type MarketFilesProps = {
  data: MarketData;
};

const PROBLEM_KEYS = {
  header: 'market.data.badFile',
  empty: 'market.data.emptyFile',
  read: 'market.data.readError',
} as const satisfies Record<FileProblem['reason'], string>;

const readFile = async (file: File): Promise<ReadFile> => {
  try {
    return { file: file.name, text: await file.text() };
  } catch {
    return { file: file.name, text: null };
  }
};

// Onde entram os .csv da Tabela de preços: pelo botão ou arrastando, um ou vários de uma vez.
const MarketFiles = ({ data }: MarketFilesProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [saved, setSaved] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const overview = marketOverview(data);

  const loadFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setBusy(true);
    const read = await Promise.all(files.map(readFile));
    const result = importFiles(marketStore.get(), read);
    setSaved(marketStore.set(result.data));
    setReport(result.report);
    setBusy(false);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Limpa a escolha: assim o mesmo arquivo pode ser carregado de novo.
    event.target.value = '';
    void loadFiles(files);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void loadFiles(Array.from(event.dataTransfer.files));
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(true);
  };

  const clear = () => {
    setConfirmingClear(false);
    setReport(null);
    setSaved(marketStore.set(emptyMarketData()));
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{t('market.data.heading')}</h2>
      <p className={styles.caption}>{t('market.data.howTo')}</p>

      <div
        className={dragging ? `${styles.drop} ${styles.dragging}` : styles.drop}
        onDragOver={handleDragOver}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <button type="button" className={styles.load} disabled={busy} onClick={() => inputRef.current?.click()}>
          <UploadIcon />
          {t('market.data.load')}
        </button>
        <span className={styles.dropHint}>{t(dragging ? 'market.data.dropActive' : 'market.data.drop')}</span>
        <input
          ref={inputRef} type="file" className={styles.input} tabIndex={-1} aria-hidden="true" multiple
          accept=".csv,text/csv" onChange={handleChange}
        />
      </div>

      <div className={styles.status} aria-live="polite">
        {busy && <p className={styles.line}>{t('market.data.reading')}</p>}
        {report && (
          <div className={styles.report}>
            {report.problems.map((problem) => (
              <p key={problem.file} className={styles.problem}>{t(PROBLEM_KEYS[problem.reason], { file: problem.file })}</p>
            ))}
            {report.added + report.duplicates + report.fragments > 0 && (
              <>
                <p className={styles.line}>
                  {t('market.data.imported', { added: report.added, fragments: report.fragments, duplicates: report.duplicates })}
                </p>
                <p className={styles.muted}>
                  {t('market.data.discarded', { selfTrades: report.selfTrades, junk: report.junk, invalid: report.invalid })}
                </p>
              </>
            )}
            {report.unknownOutland.length > 0 && (
              <p className={styles.problem}>{t('market.data.unknownOutland', { names: report.unknownOutland })}</p>
            )}
          </div>
        )}
        {!saved && <p className={styles.problem}>{t('market.data.saveFailed')}</p>}
      </div>

      {overview ? (
        <div className={styles.overview}>
          <div>
            <p className={styles.line}>
              {t('market.data.overview', {
                count: overview.count,
                first: formatSaleDate(overview.first, locale),
                last: formatSaleDate(overview.last, locale),
              })}
            </p>
            <p className={styles.muted}>
              {t('market.data.split', { coins: overview.coins, gems: overview.gems, outland: overview.outland })}
            </p>
            <p className={styles.muted}>
              {t('market.data.fragments', { zMove: overview.zMoveFragments, aoe: overview.aoeFragments })}
            </p>
          </div>
          <button
            type="button" className={styles.clear} title={t('market.data.clearTitle')} onClick={() => setConfirmingClear(true)}
          >
            <TrashIcon />
            {t('market.data.clear')}
          </button>
        </div>
      ) : (
        <p className={styles.muted}>{t('market.data.empty')}</p>
      )}

      <p className={styles.privacy}>{t('market.data.privacy')}</p>

      <ConfirmDialog
        open={confirmingClear}
        title={t('market.data.confirmTitle')}
        message={t('market.data.confirmMessage')}
        confirmLabel={t('market.data.clear')}
        onConfirm={clear}
        onCancel={() => setConfirmingClear(false)}
      />
    </section>
  );
};

export default MarketFiles;
