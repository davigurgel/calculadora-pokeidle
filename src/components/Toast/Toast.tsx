import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ToastData } from '../../utils/types';
import { TOAST_DURATION_MS } from '../../utils/utils';
import CloseIcon from '../CloseIcon/CloseIcon';
import TrashIcon from '../TrashIcon/TrashIcon';
import UndoIcon from '../UndoIcon/UndoIcon';
import styles from './Toast.module.css';

type ToastProps = {
  toast: ToastData | null;
  actionLabel: string;
  onAction: () => void;
  onClose: () => void;
  duration?: number;
  icon?: ReactNode;
  tone?: 'danger' | 'accent';
};

// A região fica sempre na página para o leitor de tela anunciar o aviso quando ele aparece.
// O tempo pausa com o mouse em cima ou com o foco dentro do aviso, e retoma de onde parou.
const Toast = ({
  toast, actionLabel, onAction, onClose, duration = TOAST_DURATION_MS, icon = <TrashIcon size={16} />, tone = 'danger',
}: ToastProps) => {
  const [paused, setPaused] = useState(false);
  const { t } = useTranslation();
  const closeRef = useRef(onClose);
  const remainingRef = useRef(duration);
  closeRef.current = onClose;
  const toastId = toast?.id;

  useEffect(() => {
    remainingRef.current = duration;
    setPaused(false);
  }, [toastId, duration]);

  useEffect(() => {
    if (toastId === undefined || paused) return undefined;
    const startedAt = Date.now();
    const timer = window.setTimeout(() => closeRef.current(), remainingRef.current);
    return () => {
      window.clearTimeout(timer);
      remainingRef.current -= Date.now() - startedAt;
    };
  }, [toastId, paused]);

  // A duração vai para o CSS como variável: a barra de tempo anima no mesmo ritmo do timer.
  const progressStyle = { '--toast-duration': `${duration}ms` } as CSSProperties;

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toast && (
        <div
          key={toast.id} className={styles.toast}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        >
          <span className={`${styles.icon} ${styles[tone]}`}>{icon}</span>
          <p className={styles.text}>
            <strong className={styles.title}>{toast.title}</strong>
            <span className={styles.message}>{toast.message}</span>
          </p>
          <button type="button" className={styles.action} onClick={onAction}>
            <UndoIcon />
            {actionLabel}
          </button>
          <button type="button" className={styles.close} aria-label={t('common.closeNotice')} onClick={onClose}>
            <CloseIcon />
          </button>
          <span
            className={paused ? `${styles.progress} ${styles.paused}` : styles.progress}
            style={progressStyle} aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
};

export default Toast;
