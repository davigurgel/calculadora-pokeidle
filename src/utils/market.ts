import type { FragmentKind } from './types';

// ---------- Outland ----------

// Wiki (Outland, #2001–#2058): variantes que nunca são shiny, nascem no Nv 100 e valem bem menos.
// A Tabela de preços não traz o número da espécie, então elas são reconhecidas pelo nome.
export const OUTLAND_SPECIES: string[] = [
  'Ancient Dragonair', 'Ancient Dragonite', 'Ancient Granbull', 'Ancient Hypno', 'Ancient Meganium',
  'Ancient Pinsir', 'Ancient Pupitar', 'Ancient Xatu',
  'Banshee Mismagius',
  'Brave Aerodactyl', 'Brave Alakazam', 'Brave Arcanine', 'Brave Blastoise', 'Brave Charizard', 'Brave Clefable',
  'Brave Mantine', 'Brave Nidoking', 'Brave Nidoqueen', 'Brave Noctowl', 'Brave Steelix', 'Brave Tyranitar',
  'Brave Venusaur',
  'Brute Rhydon', 'Charged Raichu', 'Dark Crobat',
  'Enigmatic Girafarig', 'Enraged Typhlosion', 'Evil Cloyster',
  'Freezing Aurorus', 'Freezing Dewgong',
  'Furious Ampharos', 'Furious Gyarados', 'Furious Magikarp', 'Furious Magmar', 'Furious Pidgeot',
  'Furious Sandslash', 'Furious Scizor', 'Furious Scyther', 'Furious Skarmory', 'Furious Whimsicott',
  'Furious Wigglytuff',
  'Hard Golem', 'Heavy Piloswine', 'Magma Magcargo', 'Magnetic Electabuzz', 'Milch-Miltank',
  'Psy Exeggutor', 'Psy Jynx', 'Roll Donphan',
  'Taekwondo Hitmonchan', 'Taekwondo Hitmonlee', 'Taekwondo Hitmontop',
  'Toxic Toxicroak', 'Tribal Feraligatr', 'Trickmaster Gengar',
  'War Heracross', 'War Scrafty',
];

export const speciesKey = (name: string): string => name.trim().replace(/\s+/g, ' ').toLowerCase();

const OUTLAND_KEYS = new Set(OUTLAND_SPECIES.map(speciesKey));

// O primeiro pedaço do nome ("Ancient", "Milch") de cada variante conhecida.
const OUTLAND_PREFIXES = new Set(OUTLAND_SPECIES.map((name) => speciesKey(name).split(/[\s-]/)[0]));

const namePrefix = (name: string): string => speciesKey(name).split(/[\s-]/)[0];

export const isOutlandSpecies = (name: string): boolean => OUTLAND_KEYS.has(speciesKey(name));

// Nome com cara de Outland que a lista não conhece: provavelmente uma variante nova.
export const looksLikeUnknownOutland = (name: string): boolean => {
  const key = speciesKey(name);
  return !OUTLAND_KEYS.has(key) && /[\s-]/.test(key) && OUTLAND_PREFIXES.has(namePrefix(name));
};

// ---------- Limites ----------

// Venda em Coins abaixo disso não é preço: é ouro passado de uma conta para outra (2, 4, 14 Coins...).
export const MIN_COINS_PRICE = 1_000_000;

// Em Gemas, muita gente vende qualquer pokemon por quase nada: é o piso, contado à parte.
export const GEM_FLOOR_MAX = 5;

// O repositório de dados guarda os últimos 30 dias.
export const MARKET_WINDOW_DAYS = 30;

// "Fragmento de Z-Move", "Z-Move Fragment", "TM Disk Piece" (o nome antigo da peça de Z-Move),
// "AoE TM Disk Piece"... em qualquer idioma.
export const fragmentKind = (item: string): FragmentKind | null => {
  const name = item.toLowerCase();
  if (!/(frag|piece|peça|peca|pieza|pedazo)/.test(name)) return null;
  if (/\baoe\b/.test(name)) return 'aoe';
  if (/z-?move/.test(name) || /^\s*tm disk piece\s*$/.test(name)) return 'zMove';
  return null;
};

// ---------- Formatação ----------

// Como os cards do jogo: 950K, 24M, 1,5B. O idioma decide a vírgula.
export const formatShortPrice = (value: number, locale: string): string => {
  const units: [number, string][] = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  const unit = units.find(([size]) => Math.abs(value) >= size);
  if (!unit) return Math.round(value).toLocaleString(locale);
  const scaled = value / unit[0];
  const digits = scaled >= 100 ? 0 : 1;
  return `${scaled.toLocaleString(locale, { maximumFractionDigits: digits })}${unit[1]}`;
};

const SUFFIX_SIZES: Record<string, number> = { k: 1e3, kk: 1e6, m: 1e6, kkk: 1e9, b: 1e9 };

// Preço digitado como no jogo: "24M", "1,5B", "24kk", "950k", "24.000.000" ou "300". null se não der.
export const parseShortPrice = (text: string): number | null => {
  const match = /^\s*([\d.,\s]+?)\s*(k{1,3}|m|b)?\s*$/i.exec(text);
  if (!match) return null;
  const suffix = match[2]?.toLowerCase();
  const digits = match[1].replace(/\s/g, '');
  let value: number;
  if (suffix) {
    // Com sufixo, vírgula ou ponto é a casa decimal: "1,5B" e "1.5B".
    value = Number(digits.replace(',', '.'));
  } else {
    // Sem sufixo, ponto e vírgula só separam milhar.
    value = Number(digits.replace(/[.,]/g, ''));
  }
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * (suffix ? SUFFIX_SIZES[suffix] : 1));
};

// Data e hora de uma venda no fuso de quem está vendo: "20/12 17:56" (pt-BR) ou "12/20, 5:56 PM" (en-US).
export const formatSaleDate = (timestamp: number, locale: string): string =>
  new Date(timestamp).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
