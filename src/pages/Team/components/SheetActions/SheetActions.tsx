import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import DownloadIcon from '../../../../components/DownloadIcon/DownloadIcon';
import UploadIcon from '../../../../components/UploadIcon/UploadIcon';
import styles from './SheetActions.module.css';

type SheetActionsProps = {
  canExport: boolean;
  busy: boolean;
  onExport: () => void;
  onImport: (file: File) => void;
};

// Os botões da planilha; o seletor de arquivo fica escondido e é aberto pelo botão "Importar".
const SheetActions = ({ canExport, busy, onExport, onImport }: SheetActionsProps) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Limpa a escolha: assim o mesmo arquivo pode ser importado de novo.
    event.target.value = '';
    if (file) onImport(file);
  };

  return (
    <>
      <button
        type="button" className={styles.button} title={t('team.sheet.importHint')} disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <UploadIcon />
        {t('team.sheet.import')}
      </button>
      <button
        type="button" className={styles.button} title={t('team.sheet.exportHint')} disabled={busy || !canExport}
        onClick={onExport}
      >
        <DownloadIcon />
        {t('team.sheet.export')}
      </button>
      <input
        ref={inputRef} type="file" className={styles.input} tabIndex={-1} aria-hidden="true"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        onChange={handleChange}
      />
    </>
  );
};

export default SheetActions;
