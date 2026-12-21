import { describe, expect, it } from 'vitest';
import {
  OUTLAND_SPECIES, formatSaleDate, formatShortPrice, fragmentKind, importFiles, isOutlandSpecies, looksLikeSameOwner,
  looksLikeUnknownOutland, marketOverview, mergeSales, parseMarketCsv, parseShortPrice, speciesFromItem,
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
  '2026-12-21 00:15;Item;Fragmento de Z-Move;3;Gemas;300;100;Mike;November;;;;;;',
  '2026-12-21 00:14;Item;AoE TM Disk Piece;1;Coins;5000000;5000000;Oscar;Papa;;;;;;',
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

  it('lê as vendas de fragmento de Z-Move e de AoE, pelo preço de uma peça', () => {
    const result = parseMarketCsv(CSV);
    if (!result.ok) throw new Error(result.reason);
    expect(result.fragments).toEqual([
      { date: '2026-12-21 00:15', kind: 'zMove', currency: 'gems', price: 100, quantity: 3 },
      { date: '2026-12-21 00:14', kind: 'aoe', currency: 'coins', price: 5_000_000, quantity: 1 },
    ]);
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

describe('nome do fragmento', () => {
  it('reconhece as peças de Z-Move e de AoE em qualquer idioma', () => {
    expect(fragmentKind('Fragmento de Z-Move')).toBe('zMove');
    expect(fragmentKind('Z-Move Fragment')).toBe('zMove');
    expect(fragmentKind('AoE TM Disk Piece')).toBe('aoe');
    expect(fragmentKind('TM AoE Piece')).toBe('aoe');
  });

  it('não confunde com outros itens', () => {
    expect(fragmentKind('Fragmento de Shiny Stone')).toBeNull();
    expect(fragmentKind('Water Stone')).toBeNull();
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
    expect(result.items).toHaveLength(3);
  });

  it('guarda só os 30 dias até a venda mais nova, da mais nova para a mais velha', () => {
    const result = mergeSales([], [
      sale({ date: '2026-10-01 10:00' }),
      sale({ date: '2026-12-01 10:00', price: 2 }),
      sale({ date: '2026-12-20 10:00', price: 3 }),
    ]);
    expect(result.items.map((item) => item.date)).toEqual(['2026-12-20 10:00', '2026-12-01 10:00']);
  });

  it('resume o que está guardado', () => {
    const overview = marketOverview({
      sales: [sale({ date: '2026-12-21 00:00' }), sale({ species: 'Ancient Pupitar', currency: 'gems', date: '2026-12-20 00:00' })],
      fragments: [{ date: '2026-12-19 00:00', kind: 'aoe', currency: 'coins', price: 1, quantity: 1 }],
    });
    expect(overview).toEqual({
      count: 2, coins: 1, gems: 1, outland: 1, zMoveFragments: 0, aoeFragments: 1,
      first: '2026-12-19 00:00', last: '2026-12-21 00:00',
    });
    expect(marketOverview({ sales: [], fragments: [] })).toBeNull();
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
    const { data, report } = importFiles({ sales: [], fragments: [] }, [
      { file: 'a.csv', text: CSV },
      { file: 'b.csv', text: CSV },
      { file: 'c.csv', text: 'Nome;Idade' },
      { file: 'd.csv', text: '' },
      { file: 'e.csv', text: null },
    ]);
    expect(data.sales).toHaveLength(4);
    expect(data.fragments).toHaveLength(2);
    expect(report).toEqual({
      added: 4, duplicates: 6, fragments: 2, selfTrades: 2, junk: 2, invalid: 2, unknownOutland: ['Dark Pikachu'],
      problems: [{ file: 'c.csv', reason: 'header' }, { file: 'd.csv', reason: 'empty' }, { file: 'e.csv', reason: 'read' }],
    });
  });
});
