import type { ReactNode } from 'react';
import InfoTooltip from '../../../../components/InfoTooltip/InfoTooltip';
import styles from './SummaryTile.module.css';

type SummaryTileProps = {
  label: string;
  children: ReactNode;
  info?: string; // detalhe que abre no ícone de informação, sem aumentar o quadro
};

// Um quadrinho do resumo do pokemon: o nome do dado em cima e o valor embaixo.
const SummaryTile = ({ label, children, info }: SummaryTileProps) => (
  <li className={styles.tile}>
    <span className={styles.tileLabel}>
      {label}
      {info && <InfoTooltip text={info} />}
    </span>
    <span className={styles.tileValue}>{children}</span>
  </li>
);

export default SummaryTile;
