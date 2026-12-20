import { useEffect, useId, useRef } from 'react';
import type { MouseEvent, ReactNode, SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import CloseIcon from '../CloseIcon/CloseIcon';
import styles from './Modal.module.css';

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean; // janela larga, para conteúdo com duas colunas (ex.: o tabuleiro)
};

// Janela com o <dialog> nativo: prende o foco, fecha com Esc, com o X ou com um clique no fundo.
// O conteúdo só existe enquanto ela está aberta, então cada abertura começa do zero.
const Modal = ({ open, title, onClose, children, wide = false }: ModalProps) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // O autoFocus do React roda antes do showModal; por isso o foco inicial é pedido aqui.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  // Só fecha se o clique começou e terminou no fundo: arrastar a seleção do texto
  // para fora da janela não pode apagar o que foi colado.
  const handleMouseDown = (event: MouseEvent<HTMLDialogElement>) => {
    pressedBackdrop.current = event.target === dialogRef.current;
  };
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (pressedBackdrop.current && event.target === dialogRef.current) onClose();
    pressedBackdrop.current = false;
  };

  return (
    <dialog
      ref={dialogRef} className={wide ? `${styles.dialog} ${styles.wide}` : styles.dialog} aria-labelledby={titleId}
      onCancel={handleCancel} onMouseDown={handleMouseDown} onClick={handleClick}
    >
      {open && (
        <div className={styles.content}>
          <div className={styles.header}>
            <h2 id={titleId} className={styles.title}>{title}</h2>
            <button type="button" className={styles.close} aria-label={t('common.close')} onClick={onClose}>
              <CloseIcon size={18} />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
};

export default Modal;
