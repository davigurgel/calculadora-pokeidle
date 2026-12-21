import { LEVEL_KNEE, ruleRatio } from './pricing';
import type { MarketSale, PriceEstimate } from './types';

// Os gráficos de nota × preço e nível × preço da aba Mercado: cada venda da espécie vira um ponto, a regra
// da conta vira uma linha, e o pokemon da ficha fica marcado no preço que a conta deu.

export type ScaleKind = 'linear' | 'log';

export type Domain = { min: number; max: number };

export type ChartPoint = { x: number; y: number; sale: MarketSale };

export type ChartLine = { x: number; y: number }[];

export type PriceChart = {
  xKind: ScaleKind;
  xDomain: Domain;
  yDomain: Domain;
  xTicks: number[];
  yTicks: number[];
  points: ChartPoint[];
  rule: ChartLine | null; // a regra da conta passando pelo pokemon da ficha
  yours: { x: number; y: number } | null;
  knee: number | null; // o Nv 400, quando cabe no gráfico de nível
};

// Onde um valor cai entre 0 e 1 dentro do domínio.
export const scaleFraction = (value: number, domain: Domain, kind: ScaleKind): number => {
  if (kind === 'log') return Math.log(value / domain.min) / Math.log(domain.max / domain.min);
  return (value - domain.min) / (domain.max - domain.min);
};

// Marcas de uma escala em log: 1, 2 e 5 de cada potência de 10; com muitas, só 1 e 5, só as potências,
// ou uma potência a cada tantas.
export const logTicks = (domain: Domain, maxCount = 6): number[] => {
  const lowest = Math.floor(Math.log10(domain.min));
  const highest = Math.ceil(Math.log10(domain.max));
  const inside = (tick: number) => tick >= domain.min && tick <= domain.max;
  for (const multipliers of [[1, 2, 5], [1, 5]]) {
    const ticks: number[] = [];
    for (let power = lowest; power <= highest; power += 1) {
      multipliers.forEach((multiplier) => ticks.push(multiplier * 10 ** power));
    }
    const kept = ticks.filter(inside);
    if (kept.length <= maxCount) return kept;
  }
  const powers: number[] = [];
  for (let power = lowest; power <= highest; power += 1) powers.push(10 ** power);
  const kept = powers.filter(inside);
  const stride = Math.ceil(kept.length / maxCount);
  return kept.filter((_, index) => index % stride === 0);
};

// Marcas de uma escala comum, com o passo redondo que deixa até maxCount marcas.
export const linearTicks = (domain: Domain, maxCount = 6): number[] => {
  const step = [0.25, 0.5, 1, 2, 5].find((candidate) => (domain.max - domain.min) / candidate <= maxCount - 1) ?? 10;
  const ticks: number[] = [];
  for (let tick = Math.ceil(domain.min / step) * step; tick <= domain.max + 1e-9; tick += step) {
    ticks.push(Math.round(tick * 100) / 100);
  }
  return ticks;
};

// Folga em volta dos valores: em log, um fator; na nota, meio ponto arredondado.
const PADDING = 1.4;

export const logDomain = (values: number[], floor = 0): Domain => ({
  min: Math.max(floor, Math.min(...values) / PADDING),
  max: Math.max(...values) * PADDING,
});

export const gradeDomain = (values: number[]): Domain => {
  const min = Math.floor((Math.min(...values) - 0.1) * 2) / 2;
  const max = Math.ceil((Math.max(...values) + 0.1) * 2) / 2;
  return { min: Math.max(0, min), max: Math.min(10, max) };
};

// Quantos trechos a linha da regra tem: no nível ela dobra no Nv 400, então precisa de vários.
const RULE_STEPS = 40;

const ruleLine = (domain: Domain, kind: ScaleKind, priceAt: (x: number) => number): ChartLine =>
  Array.from({ length: RULE_STEPS + 1 }, (_, index) => {
    const fraction = index / RULE_STEPS;
    const x = kind === 'log'
      ? domain.min * (domain.max / domain.min) ** fraction
      : domain.min + (domain.max - domain.min) * fraction;
    return { x, y: priceAt(x) };
  });

// O preço fica fora do gráfico quando a linha da regra vai longe demais: corta nos limites dos pontos.
const clampLine = (line: ChartLine, domain: Domain): ChartLine =>
  line.filter((point) => point.y >= domain.min && point.y <= domain.max);

const buildChart = (
  xKind: ScaleKind,
  xDomain: Domain,
  points: ChartPoint[],
  yours: { x: number; y: number } | null,
  priceAt: ((x: number) => number) | null,
  knee: number | null,
): PriceChart => {
  const prices = [...points.map((point) => point.y), ...(yours ? [yours.y] : [])];
  const yDomain = logDomain(prices);
  return {
    xKind,
    xDomain,
    yDomain,
    xTicks: xKind === 'log' ? logTicks(xDomain) : linearTicks(xDomain),
    yTicks: logTicks(yDomain, 5),
    points,
    rule: priceAt ? clampLine(ruleLine(xDomain, xKind, priceAt), yDomain) : null,
    yours,
    knee,
  };
};

// Nota × preço: cada venda com o preço que teria no nível da ficha, para sobrar só o efeito da nota.
export const gradeChart = (estimate: PriceEstimate, grade: number | null, level: number): PriceChart | null => {
  const sales = estimate.sales.filter((sale) => sale.grade > 0);
  if (sales.length === 0) return null;
  const points = sales.map((sale) => ({
    x: sale.grade,
    y: sale.price * ruleRatio({ grade: null, level: sale.level }, { grade: null, level }, estimate.rule),
    sale,
  }));
  const base = estimate.base.median;
  const hasYours = grade !== null && grade > 0;
  const xDomain = gradeDomain([...points.map((point) => point.x), ...(hasYours ? [grade] : [])]);
  const priceAt = hasYours ? (x: number) => base * ruleRatio({ grade, level }, { grade: x, level }, estimate.rule) : null;
  return buildChart('linear', xDomain, points, hasYours ? { x: grade, y: base } : null, priceAt, null);
};

// Nível × preço: cada venda com o preço que teria na nota da ficha, para sobrar só o efeito do nível.
export const levelChart = (estimate: PriceEstimate, grade: number | null, level: number): PriceChart | null => {
  if (estimate.sales.length === 0) return null;
  const points = estimate.sales.map((sale) => ({
    x: Math.max(1, sale.level),
    y: sale.price * ruleRatio({ grade: sale.grade, level: 1 }, { grade, level: 1 }, estimate.rule),
    sale,
  }));
  const base = estimate.base.median;
  const xDomain = logDomain([...points.map((point) => point.x), level], 1);
  const priceAt = (x: number) => base * ruleRatio({ grade, level }, { grade, level: x }, estimate.rule);
  const knee = LEVEL_KNEE >= xDomain.min && LEVEL_KNEE <= xDomain.max ? LEVEL_KNEE : null;
  return buildChart('log', xDomain, points, { x: Math.max(1, level), y: base }, priceAt, knee);
};
