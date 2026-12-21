import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import { LANGUAGES, LANGUAGE_NAMES } from '../../utils/language';
import type { Language } from '../../utils/language';
import FlagIcon from '../../components/FlagIcon/FlagIcon';
import styles from './LanguageSelect.module.css';

// Select próprio (botão + lista) porque o <select> nativo não mostra imagem nas opções.
// Teclado: setas, Home e End andam; Enter ou Espaço escolhem; Esc fecha.
const LanguageSelect = () => {
  const { t, i18n } = useTranslation();
  const current = useLocale();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(LANGUAGES.indexOf(current));
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const optionId = (index: number) => `${listId}-${index}`;

  useEffect(() => {
    if (!open) return undefined;
    listRef.current?.focus();
    const closeOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOutside);
    return () => document.removeEventListener('mousedown', closeOutside);
  }, [open]);

  const openList = () => {
    setActiveIndex(LANGUAGES.indexOf(current));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };
  const choose = (language: Language) => {
    i18n.changeLanguage(language);
    close();
  };

  const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openList();
    }
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = LANGUAGES.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(activeIndex + 1, last),
      ArrowUp: Math.max(activeIndex - 1, 0),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActiveIndex(moves[event.key]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(LANGUAGES[activeIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={buttonRef} type="button" className={styles.button}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-label={`${t('language.label')}: ${LANGUAGE_NAMES[current]}`}
        onClick={() => (open ? setOpen(false) : openList())} onKeyDown={handleButtonKeyDown}
      >
        <FlagIcon language={current} />
        <span>{LANGUAGE_NAMES[current]}</span>
        <svg className={styles.chevron} viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={listRef} id={listId} role="listbox" tabIndex={-1} className={styles.list}
          aria-label={t('language.label')} aria-activedescendant={optionId(activeIndex)}
          onKeyDown={handleListKeyDown}
        >
          {LANGUAGES.map((language, index) => {
            const classes = [
              styles.option,
              index === activeIndex ? styles.active : '',
              language === current ? styles.selected : '',
            ].filter(Boolean).join(' ');
            return (
              <li
                key={language} id={optionId(index)} role="option" lang={language}
                aria-selected={language === current} className={classes}
                onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(language)}
              >
                <FlagIcon language={language} />
                {LANGUAGE_NAMES[language]}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default LanguageSelect;
