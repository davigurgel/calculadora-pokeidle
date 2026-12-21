import { describe, expect, it } from 'vitest';
import {
  OUTLAND_SPECIES, estimatePrice, importFiles, formatSaleDate, formatShortPrice, headlineEstimate, isOutlandSpecies, listingVerdict, looksLikeSameOwner,
  looksLikeUnknownOutland, marketOverview, median, mergeSales, parseMarketCsv, parseShortPrice, speciesFromItem,
} from './market';
import type { MarketSale } from './types';

const HEADER = 'Data;Tipo;Item;Quantidade;Moeda;Valor total;Valor unitário;Vendedor;Comprador;Nível;Shiny;Nota;IV total;Potência;Qualidade';

// Nicks inventados: só servem para o teste de troca entre contas.
const CSV = [
  `\uFEFF${HEADER}`,
  '2026-12-21 00:22;Pokemon;Magma Magcargo Nv 100;1;Coins;22000000;22000000;Alfa;Bravo;100;;3,565;117;3;1,772',
  '2026-12-21 00:22;Pokemon;Camerupt Nv 219;1;Gemas;1500;1500;Charlie;Delta;219;sim;6,009;155;1;1,098',
  '2026-12-21 00:20;Pokemon;Gengar Nv 300;1;Gemas;900;900;Fulano;fulano2;300;;4,2;140;2;1,3',
  '2026-12-21 00:19;Pokemon;Gengar Nv 300;1;Coins;4;4;Echo;Foxtrot;300;;4,2;140;2;1,3',
  '2026-12-21 00:18;Pokemon;Weird Gengar Nv 100;1;Coins;20000000;20000000;Golf;Hotel;100;;4;130;1;1,2',
  '2026-12-21 00:17;Pokemon;Dark Pikachu Nv 100;1;Coins;20000000;20000000;India;Juliett;100;;4;130;1;1,2',
  '2026-12-21 00:16;Item;Water Stone;1;Coins;20000;20000;Kilo;Lima;;;;;;',
  'quebrada;Pokemon;;;;;;;;;;;;;',
].join('\r\n');

const sale = (overrides: Partial<MarketSale>): MarketSale => ({
  date: '2026-12-20 10:00',
  species: 'Gengar',
  level: 300,
  currency: 'coins',
  price: 25_000_000,
  shiny: false,
  grade: 4,
  ivTotal: 130,
  potency: 1,
  quality: 1.2,
  ...overrides,
});

describe('leitura do .csv da Tabela de preços', () => {
  it('lê as vendas de pokemon pelo nome das colunas', () => {
    const result = parseMarketCsv(CSV);
    if (!result.ok) throw new Error(result.reason);
    expect(result.sales[0]).toEqual({
      date: '2026-12-21 00:22', species: 'Magma Magcargo', level: 100, currency: 'coins', price: 22_000_000,
      shiny: false, grade: 3.565, ivTotal: 117, potency: 3, quality: 1.772,
    });
    expect(result.sales[1]).toMatchObject({ species: 'Camerupt', currency: 'gems', price: 1500, shiny: true });
  });

  it('não guarda os nicks', () => {
    const result = parseMarketCsv(CSV);
    if (!result.ok) throw new Error(result.reason);
    const text = JSON.stringify(result);
    ['Alfa', 'Bravo', 'Charlie', 'Delta', 'Fulano'].forEach((nick) => expect(text).not.toContain(nick));
  });

  it('separa troca entre contas, preço sem sentido, item e linha quebrada', () => {
    const result = parseMarketCsv(CSV);
    if (!result.ok) throw new Error(result.reason);
    expect(result.sales).toHaveLength(4);
    expect(result).toMatchObject({ selfTrades: 1, junk: 1, otherTypes: 1, invalid: 1 });
  });

  it('avisa de nome com cara de Outland que a lista não conhece', () => {
    const result = parseMarketCsv(CSV);
    if (!result.ok) throw new Error(result.reason);
    expect(result.unknownOutland).toEqual(['Dark Pikachu']);
  });

  it('recusa arquivo vazio ou de outra tabela', () => {
    expect(parseMarketCsv('')).toEqual({ ok: false, reason: 'empty' });
    expect(parseMarketCsv('Nome;Idade\nAna;3')).toEqual({ ok: false, reason: 'header' });
  });

  it('tira o nível do nome do item', () => {
    expect(speciesFromItem('Ancient Pupitar Nv 100')).toBe('Ancient Pupitar');
    expect(speciesFromItem('Mr. Mime Nv 1.276')).toBe('Mr. Mime');
  });
});

describe('troca entre contas', () => {
  it('reconhece o mesmo começo de nick ou um nick dentro do outro', () => {
    expect(looksLikeSameOwner('Joaozinho', 'joaozinho2')).toBe(true);
    expect(looksLikeSameOwner('xXMariaXx', 'maria')).toBe(true);
    expect(looksLikeSameOwner('Pedro', 'Pedro')).toBe(true);
  });

  it('não confunde nicks diferentes', () => {
    expect(looksLikeSameOwner('Ana', 'Anabela')).toBe(false);
    expect(looksLikeSameOwner('Alfa', 'Bravo')).toBe(false);
    expect(looksLikeSameOwner('', 'Bravo')).toBe(false);
  });
});

describe('Outland', () => {
  it('conhece as 57 variantes nomeadas', () => {
    expect(OUTLAND_SPECIES).toHaveLength(57);
    expect(new Set(OUTLAND_SPECIES).size).toBe(57);
  });

  it('reconhece pelo nome, sem ligar para maiúscula', () => {
    expect(isOutlandSpecies('Ancient Pupitar')).toBe(true);
    expect(isOutlandSpecies('milch-miltank')).toBe(true);
    expect(isOutlandSpecies('Pupitar')).toBe(false);
    expect(isOutlandSpecies('Alolan Raichu')).toBe(false);
  });

  it('só estranha nomes com o prefixo de uma variante', () => {
    expect(looksLikeUnknownOutland('Furious Pikachu')).toBe(true);
    expect(looksLikeUnknownOutland('Furious Gyarados')).toBe(false);
    expect(looksLikeUnknownOutland('Galarian Ponyta')).toBe(false);
    expect(looksLikeUnknownOutland('Psyduck')).toBe(false);
  });
});

describe('juntar arquivos', () => {
  it('não repete a mesma venda', () => {
    const first = [sale({ price: 1 }), sale({ price: 2 })];
    const result = mergeSales(first, [sale({ price: 2 }), sale({ price: 3 })]);
    expect(result.added).toBe(1);
    expect(result.duplicates).toBe(1);
    expect(result.sales).toHaveLength(3);
  });

  it('guarda só os 30 dias até a venda mais nova, da mais nova para a mais velha', () => {
    const result = mergeSales([], [
      sale({ date: '2026-10-01 10:00' }),
      sale({ date: '2026-12-01 10:00', price: 2 }),
      sale({ date: '2026-12-20 10:00', price: 3 }),
    ]);
    expect(result.sales.map((item) => item.date)).toEqual(['2026-12-20 10:00', '2026-12-01 10:00']);
  });

  it('resume o que está guardado', () => {
    const overview = marketOverview([
      sale({ date: '2026-12-21 00:00' }), sale({ species: 'Ancient Pupitar', currency: 'gems', date: '2026-12-20 00:00' }),
    ]);
    expect(overview).toEqual({ count: 2, coins: 1, gems: 1, outland: 1, first: '2026-12-20 00:00', last: '2026-12-21 00:00' });
    expect(marketOverview([])).toBeNull();
  });
});

describe('preço pelas vendas parecidas', () => {
  const query = { species: 'Gengar', level: 300, shiny: false, potency: 1, grade: 4 };

  it('usa as mais parecidas quando há vendas suficientes', () => {
    const sales = [20, 24, 30].map((millions) => sale({ price: millions * 1e6 }));
    const estimate = estimatePrice([...sales, sale({ level: 2000, price: 500e6 })], query, 'coins');
    expect(estimate).toMatchObject({ step: 'close', count: 3, median: 24e6, low: 22e6, high: 27e6 });
  });

  it('abre a busca quando falta venda parecida e diz até onde foi', () => {
    const sales = [sale({ grade: 4.4 }), sale({ grade: 4.3 }), sale({ grade: 3.7 })];
    expect(estimatePrice(sales, query, 'coins')?.step).toBe('similar');
    const otherPotency = [sale({ potency: 5 }), sale({ potency: 5 }), sale({ potency: 5 })];
    expect(estimatePrice(otherPotency, query, 'coins')?.step).toBe('species');
  });

  it('nunca mistura Coins com Gemas nem shiny com normal', () => {
    const sales = [sale({ currency: 'gems', price: 300 }), sale({ shiny: true, currency: 'gems', price: 5000 })];
    expect(estimatePrice(sales, query, 'coins')).toBeNull();
    expect(estimatePrice(sales, query, 'gems')?.median).toBe(300);
  });

  it('em Gemas, conta o piso à parte', () => {
    const sales = [2, 3, 4, 200, 250, 300].map((price) => sale({ currency: 'gems', price }));
    const estimate = estimatePrice(sales, query, 'gems');
    expect(estimate).toMatchObject({ median: 250, count: 3, floor: { count: 3, median: 3 } });
  });

  it('ignora preço absurdo', () => {
    const sales = [20, 22, 24, 26, 5000].map((millions) => sale({ price: millions * 1e6 }));
    expect(estimatePrice(sales, query, 'coins')?.count).toBe(4);
  });

  it('shiny só vale em Gemas; o normal prefere Coins', () => {
    const sales = [sale({ price: 30e6 }), sale({ currency: 'gems', price: 200 }), sale({ shiny: true, currency: 'gems', price: 3000 })];
    expect(headlineEstimate(sales, query)?.currency).toBe('coins');
    expect(headlineEstimate(sales, { ...query, shiny: true })?.median).toBe(3000);
  });

  it('diz se o anúncio está barato', () => {
    const estimate = estimatePrice([20, 24, 30].map((millions) => sale({ price: millions * 1e6 })), query, 'coins');
    if (!estimate) throw new Error('sem estimativa');
    expect(listingVerdict(15e6, estimate)).toBe('cheap');
    expect(listingVerdict(24e6, estimate)).toBe('fair');
    expect(listingVerdict(40e6, estimate)).toBe('expensive');
  });

  it('mediana não é média', () => {
    expect(median([1, 2, 100])).toBe(2);
  });
});

describe('preço curto', () => {
  it('escreve como os cards do jogo', () => {
    expect(formatShortPrice(24_000_000, 'pt-BR')).toBe('24M');
    expect(formatShortPrice(1_500_000_000, 'pt-BR')).toBe('1,5B');
    expect(formatShortPrice(1_500_000_000, 'en-US')).toBe('1.5B');
    expect(formatShortPrice(950, 'pt-BR')).toBe('950');
    expect(formatShortPrice(179_000_000, 'pt-BR')).toBe('179M');
  });
});

describe('preço digitado', () => {
  it('entende o jeito do jogo de escrever', () => {
    expect(parseShortPrice('24M')).toBe(24_000_000);
    expect(parseShortPrice('1,5B')).toBe(1_500_000_000);
    expect(parseShortPrice('1.5b')).toBe(1_500_000_000);
    expect(parseShortPrice('24kk')).toBe(24_000_000);
    expect(parseShortPrice('950k')).toBe(950_000);
    expect(parseShortPrice('24.000.000')).toBe(24_000_000);
    expect(parseShortPrice(' 300 ')).toBe(300);
  });

  it('recusa o que não é preço', () => {
    expect(parseShortPrice('')).toBeNull();
    expect(parseShortPrice('abc')).toBeNull();
    expect(parseShortPrice('0')).toBeNull();
  });
});

describe('data da venda', () => {
  it('sai como o idioma escreve', () => {
    expect(formatSaleDate('2026-12-20 17:56', 'pt-BR')).toBe('20/12, 17:56');
    expect(formatSaleDate('sem data', 'pt-BR')).toBe('sem data');
  });
});

describe('carregar vários arquivos', () => {
  it('soma o que cada arquivo trouxe e avisa dos que não serviram', () => {
    const { sales, report } = importFiles([], [
      { file: 'a.csv', text: CSV },
      { file: 'b.csv', text: CSV },
      { file: 'c.csv', text: 'Nome;Idade' },
      { file: 'd.csv', text: '' },
      { file: 'e.csv', text: null },
    ]);
    expect(sales).toHaveLength(4);
    expect(report).toEqual({
      added: 4, duplicates: 4, selfTrades: 2, junk: 2, invalid: 2, unknownOutland: ['Dark Pikachu'],
      problems: [{ file: 'c.csv', reason: 'header' }, { file: 'd.csv', reason: 'empty' }, { file: 'e.csv', reason: 'read' }],
    });
  });
});
