import { useEffect, useRef, useState } from 'react';
import type { ToastData } from '../../utils/types';
import { TOAST_DURATION_MS } from '../../utils/utils';
import styles from './Toast.module.css';

type ToastProps = {
  toast: ToastData | null;
  actionLabel: string;
  onAction: () => void;
  onClose: () => void;
  duration?: number;
};

// A região fica sempre na página para o leitor de tela anunciar o aviso quando ele aparece.
// O tempo pausa com o mouse em cima ou com o foco dentro do aviso.
const Toast = ({ toast, actionLabel, onAction, onClose, duration = TOAST_DURATION_MS }: ToastProps) => {
  const [paused, setPaused] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!toast || paused) return undefined;
    const timer = window.setTimeout(() => closeRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [toast, paused, duration]);

  useEffect(() => setPaused(false), [toast?.id]);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toast && (
        <div
          key={toast.id} className={styles.toast}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        >
          <span className={styles.message}>{toast.message}</span>
          <button type="button" className={styles.action} onClick={onAction}>{actionLabel}</button>
          <button type="button" className={styles.close} aria-label="Fechar aviso" onClick={onClose}>×</button>
        </div>
      )}
    </div>
  );
};

export default Toast;
