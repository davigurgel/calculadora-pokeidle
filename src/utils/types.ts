export type Mode = 'pvp' | 'pve' | 'igual';

export type CombatStat = 'HP' | 'ATK' | 'DEF' | 'SP.ATK' | 'SP.DEF';
export type Stat = CombatStat | 'SPD';

export type Card = {
  text: string;
  tag: string;
};

export type CardStatus = {
  ok: boolean;
  text: string;
};

export type Pokemon = {
  level: number;
  stats: Record<Stat, number>;
  name: string;
  shiny: boolean;
};

export type ComparedPokemon = Pokemon & {
  tag: string;
  number: number;
};

export type Entry = {
  pokemon: ComparedPokemon;
  shownLevel: number;
  effectiveLevel: number;
  scaled: Record<CombatStat, number>;
  sum: number;
  sumAt100: number;
};

export type Comparison = {
  entries: Entry[];
  bestIndex: number;
  usePvp: boolean;
};

export type Verdict = {
  best: Entry;
  second: Entry;
  gap: number;
  tie: boolean;
};

export type RankingItem = {
  entry: Entry;
  position: number;
  isBest: boolean;
  percentOfBest: number;
  behindPercent: number | null;
  levelToMatch: number | null;
  countsAs: number | null;
  leads: CombatStat[];
};

export type StatCell = {
  value: number;
  isTop: boolean;
  behindPercent: number | null;
};

export type Row = {
  entry: Entry;
  position: number;
  isBest: boolean;
  cells: Record<CombatStat, StatCell>;
  total: StatCell;
};
