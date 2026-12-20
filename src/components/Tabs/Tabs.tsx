import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import styles from './Tabs.module.css';

export type TabItem<Id extends string> = {
  id: Id;
  label: string;
  content: ReactNode;
};

type TabsProps<Id extends string> = {
  label: string;
  tabs: TabItem<Id>[];
  activeId: Id;
  onChange: (id: Id) => void;
};

const KEY_OFFSETS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

// Todas as abas ficam montadas e a inativa só fica escondida: trocar de aba não perde o que foi digitado.
const Tabs = <Id extends string,>({ label, tabs, activeId, onChange }: TabsProps<Id>) => {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const nextIndex = (key: string, current: number): number | null => {
    if (key in KEY_OFFSETS) return (current + KEY_OFFSETS[key] + tabs.length) % tabs.length;
    if (key === 'Home') return 0;
    if (key === 'End') return tabs.length - 1;
    return null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = tabs.findIndex((tab) => tab.id === activeId);
    const next = nextIndex(event.key, current);
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next].id);
    buttons.current[next]?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label={label} className={styles.list} onKeyDown={handleKeyDown}>
        {tabs.map((tab, index) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(element) => { buttons.current[index] = element; }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              className={selected ? `${styles.tab} ${styles.active}` : styles.tab}
              onClick={() => onChange(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== activeId}
          className={styles.panel}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
};

export default Tabs;
