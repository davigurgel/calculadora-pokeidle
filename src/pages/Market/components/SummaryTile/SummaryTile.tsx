import type { ReactNode } from 'react';
import styles from './SummaryTile.module.css';

type SummaryTileProps = {
  label: string;
  children: ReactNode;
  note?: string; // linha pequena embaixo do valor
};

// Um quadrinho do resumo do pokemon: o nome do dado em cima e o valor embaixo.
const SummaryTile = ({ label, children, note }: SummaryTileProps) => (
  <li className={styles.tile}>
    <span className={styles.tileLabel}>{label}</span>
    <span className={styles.tileValue}>{children}</span>
    {note && <span className={styles.tileNote}>{note}</span>}
  </li>
);

export default SummaryTile;
