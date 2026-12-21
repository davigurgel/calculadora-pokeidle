import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useElementWidth } from '../../../../hooks/useElementWidth';
import { scaleFraction } from '../../../../utils/priceChart';
import type { ChartPoint, PriceChart } from '../../../../utils/priceChart';
import styles from './ScatterChart.module.css';

type ScatterChartProps = {
  title: string;
  caption: string; // o que o eixo do preço mostra
  chart: PriceChart;
  formatX: (value: number) => string;
  formatY: (value: number) => string;
  describe: (point: ChartPoint) => string[]; // as linhas da dica de cada venda
  yoursLabel: string;
  kneeLabel: string;
};

const HEIGHT = 220;
const MARGIN = { top: 16, right: 16, bottom: 28, left: 48 };
const POINT_RADIUS = 4.5;
const HIT_RADIUS = 11; // a área de passar o mouse é maior que a bolinha
const DIAMOND = 7;
const LABEL_ROOM = 50;
const TOOLTIP_HALF_WIDTH = 90; // a dica não sai pelos lados do gráfico

// Dispersão de vendas com preço em log: cada venda é uma bolinha, a regra da conta é a linha tracejada e o
// pokemon da ficha é o losango, com o nome ao lado. Passar o mouse (ou o Tab) numa venda mostra os dados dela.
const ScatterChart = ({ title, caption, chart, formatX, formatY, describe, yoursLabel, kneeLabel }: ScatterChartProps) => {
  const [boxRef, width] = useElementWidth<HTMLDivElement>(320);
  const [active, setActive] = useState<number | null>(null);
  const plotWidth = Math.max(120, width - MARGIN.left - MARGIN.right);
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const left = (value: number) => MARGIN.left + scaleFraction(value, chart.xDomain, chart.xKind) * plotWidth;
  const top = (value: number) => MARGIN.top + (1 - scaleFraction(value, chart.yDomain, 'log')) * plotHeight;
  const rulePath = chart.rule && chart.rule.length > 1
    ? chart.rule.map((point, index) => `${index === 0 ? 'M' : 'L'}${left(point.x).toFixed(1)},${top(point.y).toFixed(1)}`).join(' ')
    : null;
  // Rótulo perto da borda direita vai para o lado esquerdo da marca, para não sair do gráfico.
  const nearRight = (position: number) => position > MARGIN.left + plotWidth - LABEL_ROOM;
  const activePoint = active !== null ? chart.points[active] : null;
  const tooltipStyle = activePoint
    ? {
      '--tip-x': `${Math.min(width - TOOLTIP_HALF_WIDTH, Math.max(TOOLTIP_HALF_WIDTH, left(activePoint.x)))}px`,
      '--tip-y': `${top(activePoint.y) - HIT_RADIUS}px`,
    } as CSSProperties
    : undefined;

  return (
    <figure className={styles.figure}>
      <figcaption className={styles.title}>
        {title}
        <span className={styles.caption}>{caption}</span>
      </figcaption>
      <div ref={boxRef} className={styles.plot}>
        <svg className={styles.svg} width={width} height={HEIGHT} role="img" aria-label={`${title}. ${caption}`}>
          {chart.yTicks.map((tick) => (
            <g key={`y${tick}`}>
              <line className={styles.grid} x1={MARGIN.left} x2={MARGIN.left + plotWidth} y1={top(tick)} y2={top(tick)} />
              <text className={styles.axisLabel} x={MARGIN.left - 6} y={top(tick)} textAnchor="end" dominantBaseline="middle">
                {formatY(tick)}
              </text>
            </g>
          ))}
          <line className={styles.axis} x1={MARGIN.left} x2={MARGIN.left + plotWidth} y1={MARGIN.top + plotHeight} y2={MARGIN.top + plotHeight} />
          {chart.xTicks.map((tick) => (
            <text key={`x${tick}`} className={styles.axisLabel} x={left(tick)} y={HEIGHT - 8} textAnchor="middle">
              {formatX(tick)}
            </text>
          ))}
          {chart.knee !== null && (
            <g>
              <line className={styles.knee} x1={left(chart.knee)} x2={left(chart.knee)} y1={MARGIN.top} y2={MARGIN.top + plotHeight} />
              <text
                className={styles.axisLabel} y={MARGIN.top + 8}
                x={left(chart.knee) + (nearRight(left(chart.knee)) ? -4 : 4)} textAnchor={nearRight(left(chart.knee)) ? 'end' : 'start'}
              >
                {kneeLabel}
              </text>
            </g>
          )}
          {rulePath && <path className={styles.rule} d={rulePath} />}
          {chart.points.map((point, index) => (
            <circle
              key={point.sale.id} className={`${styles.point} ${index === active ? styles.activePoint : ''}`}
              cx={left(point.x)} cy={top(point.y)} r={POINT_RADIUS}
            />
          ))}
          {chart.yours && (
            <g>
              <path
                className={styles.yours}
                d={`M${left(chart.yours.x)},${top(chart.yours.y) - DIAMOND} l${DIAMOND},${DIAMOND} l${-DIAMOND},${DIAMOND} l${-DIAMOND},${-DIAMOND} Z`}
              />
              <text
                className={styles.yoursLabel}
                x={left(chart.yours.x) + (nearRight(left(chart.yours.x)) ? -DIAMOND - 4 : DIAMOND + 4)}
                y={top(chart.yours.y) - DIAMOND - 2}
                textAnchor={nearRight(left(chart.yours.x)) ? 'end' : 'start'}
              >
                {yoursLabel}
              </text>
            </g>
          )}
          {chart.points.map((point, index) => (
            <circle
              key={`hit${point.sale.id}`} className={styles.hit} cx={left(point.x)} cy={top(point.y)} r={HIT_RADIUS}
              tabIndex={0} role="img" aria-label={describe(point).join('. ')}
              onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)} onBlur={() => setActive(null)}
            />
          ))}
        </svg>
        {activePoint && (
          <div className={styles.tooltip} style={tooltipStyle} role="presentation">
            {describe(activePoint).map((line) => <p key={line} className={styles.tooltipLine}>{line}</p>)}
          </div>
        )}
      </div>
    </figure>
  );
};

export default ScatterChart;
