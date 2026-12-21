import { useTranslation } from 'react-i18next';
import Modal from '../../../../components/Modal/Modal';
import styles from './ImportDialog.module.css';

type ImportDialogProps = {
  open: boolean;
  count: number;
  current: number;
  onReplace: () => void;
  onMerge: () => void;
  onCancel: () => void;
};

// Só aparece quando já existe uma lista: decide entre trocar tudo ou juntar as fichas novas.
const ImportDialog = ({ open, count, current, onReplace, onMerge, onCancel }: ImportDialogProps) => {
  const { t } = useTranslation();
  return (
    <Modal open={open} title={t('team.sheet.dialogTitle')} onClose={onCancel}>
      <p className={styles.message}>{t('team.sheet.dialogMessage', { count, current })}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.cancel} onClick={onCancel} data-autofocus>
          {t('common.cancel')}
        </button>
        <button type="button" className={styles.merge} onClick={onMerge}>{t('team.sheet.merge')}</button>
        <button type="button" className={styles.replace} onClick={onReplace}>{t('team.sheet.replace')}</button>
      </div>
    </Modal>
  );
};

export default ImportDialog;
