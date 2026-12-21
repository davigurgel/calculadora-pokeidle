// O mercado paga mais quando o IV está no stat de ataque que a espécie usa?
//
// A ficha não diz se os golpes da espécie são físicos (ATK) ou especiais (SP.ATK), e os stats base não
// bastam: a categoria vem dos golpes. A ideia é ler isso nas vendas: dentro da mesma espécie e do mesmo
// mercado, ver se as vendas que saíram acima da conta (nota e nível) têm o IV concentrado num stat. A
// nota já inclui o IV somado, então o que sobra é o efeito de onde o IV está, não de quanto ele é.
//
// Como rodar (com o repositório de dados clonado ao lado deste):
//   npm run analise:ataque
// Outra pasta de dados: DADOS_MERCADO=/caminho/para/pokeidle-mercado-dados npm run analise:ataque
// Outro mínimo de vendas por grupo: VENDAS_MINIMAS=20 npm run analise:ataque

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { it } from 'vitest';
import { parseDayFile, readSales } from '../src/utils/marketRepo';
import { GEM_FLOOR_MAX } from '../src/utils/market';
import { adjustedPrice } from '../src/utils/pricing';
import type { MarketSale, Stat } from '../src/utils/types';

const DATA_FOLDER = process.env.DADOS_MERCADO ?? '../pokeidle-mercado-dados';
const MINIMUM_SALES = Number(process.env.VENDAS_MINIMAS ?? 8);
const STATS: Stat[] = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'];
// Correlação que dificilmente sai por acaso: |r| acima de 2 / √n (cerca de 95% de confiança).
const clearSignal = (correlation: number, count: number): boolean => Math.abs(correlation) >= 2 / Math.sqrt(count);

type Residual = { sale: MarketSale; residual: number };

const loadSales = (): MarketSale[] => {
  const folder = `${DATA_FOLDER}/pokemon`;
  if (!existsSync(folder)) throw new Error(`Não achei ${folder}. Clone o pokeidle-mercado-dados ou use DADOS_MERCADO.`);
  return readdirSync(folder).flatMap((species) => readdirSync(`${folder}/${species}`).flatMap((day) => {
    const file = parseDayFile(JSON.parse(readFileSync(`${folder}/${species}/${day}`, 'utf8')));
    return file ? readSales(file).sales : [];
  }));
};

const median = (values: number[]): number => {
  const sorted = [...values].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const pearson = (first: number[], second: number[]): number => {
  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const firstMean = average(first);
  const secondMean = average(second);
  let product = 0;
  let firstSquares = 0;
  let secondSquares = 0;
  first.forEach((value, index) => {
    product += (value - firstMean) * (second[index] - secondMean);
    firstSquares += (value - firstMean) ** 2;
    secondSquares += (second[index] - secondMean) ** 2;
  });
  return firstSquares && secondSquares ? product / Math.sqrt(firstSquares * secondSquares) : 0;
};

// Mesmas vendas que entram no preço: sem TM, sem o piso de Gemas e com o IV de cada stat.
const usable = (sale: MarketSale): boolean =>
  !sale.zMove && !sale.aoe && STATS.every((stat) => sale.ivs[stat] !== null)
  && !(sale.currency === 'gems' && !sale.shiny && sale.price <= GEM_FLOOR_MAX);

const groupKey = (sale: MarketSale): string => `${sale.species} · ${sale.currency} · ${sale.shiny ? 'shiny' : 'normal'}`;

// Quanto cada venda saiu acima (positivo) ou abaixo da mediana das outras, trazidas para a nota e o nível dela.
const residuals = (group: MarketSale[]): Residual[] => group.map((target) => {
  const others = group.filter((sale) => sale !== target).map((sale) => Math.log(adjustedPrice(sale, target.grade, target.level)));
  return { sale: target, residual: Math.log(target.price) - median(others) };
});

const statColumns = (rows: Residual[]): string => STATS.map((stat) => {
  const correlation = pearson(rows.map((row) => row.residual), rows.map((row) => row.sale.ivs[stat] ?? 0));
  const mark = clearSignal(correlation, rows.length) ? '*' : ' ';
  return `${stat} ${correlation.toFixed(2).padStart(5)}${mark}`;
}).join('  ');

it('IV de cada stat contra o preço, por espécie', () => {
  const sales = loadSales().filter(usable);
  const days = [...new Set(sales.map((sale) => new Date(sale.at).toISOString().slice(0, 10)))].sort();
  const groups = new Map<string, MarketSale[]>();
  sales.forEach((sale) => groups.set(groupKey(sale), [...(groups.get(groupKey(sale)) ?? []), sale]));
  const measured = [...groups.entries()]
    .filter(([, group]) => group.length >= MINIMUM_SALES)
    .map(([key, group]) => ({ key, rows: residuals(group) }))
    .sort((first, second) => second.rows.length - first.rows.length);
  const allRows = measured.flatMap((group) => group.rows);

  const lines = [
    `Vendas usadas: ${sales.length}, de ${days.length} dia(s): ${days.join(', ')}`,
    `Grupos (espécie · moeda · shiny) com ${MINIMUM_SALES} vendas ou mais: ${measured.length}, com ${allRows.length} vendas`,
    '',
    'Correlação entre a sobra do preço e o IV de cada stat (−1 a 1; 0 = sem relação).',
    'Positivo: o mercado paga mais com IV nesse stat. * = sinal claro (|r| ≥ 2/√n).',
    '',
    `${'Todos os grupos'.padEnd(40)} n ${String(allRows.length).padStart(4)}  ${statColumns(allRows)}`,
    ...measured.map(({ key, rows }) => `${key.padEnd(40)} n ${String(rows.length).padStart(4)}  ${statColumns(rows)}`),
  ];
  console.log(lines.join('\n'));
});
