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

export type StatDiff = {
  stat: CombatStat;
  diff: number;
};

export type Verdict = {
  best: Entry;
  second: Entry;
  gap: number;
  tie: boolean;
  win: StatDiff[];
  lose: StatDiff[];
};

export type Row = {
  entry: Entry;
  isBest: boolean;
  position: number;
  countsAs: number | null;
  isTop: Record<CombatStat, boolean>;
  diffPercent: number | null;
  levelToMatch: number | null;
};
