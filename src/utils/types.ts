// Onde o pokemon vai lutar: cada lugar tem a sua régua de nível (ver wiki).
export type Arena = 'hunt' | 'pvp' | 'guerra' | 'showdown';

// Qual nível entra na conta: o de cada ficha ou um nível igual para todos.
export type LevelMode = 'ficha' | 'igual';

export type ArenaRule = {
  label: string;
  where: string;
  short: string;
};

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
  matchUnreachable: boolean;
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

// ---------- Abas ----------

export type TabId = 'comparar' | 'xp';

// ---------- XP ----------

// Quem sobe: o treinador e o pokemon ativo têm níveis e bônus separados (ver wiki, Níveis e XP).
export type XpTarget = 'treinador' | 'pokemon';

export type BonusId = 'xpBoost' | 'xpBoostPokemon' | 'vip' | 'guild' | 'twitch' | 'kick' | 'sacrificio' | 'atrasados';

export type XpBonus = {
  id: BonusId;
  label: string;
  multiplier: number;
  appliesTo: XpTarget[];
};

export type XpFormValues = {
  target: XpTarget;
  currentLevel: string;
  xpInLevel: string;
  targetLevel: string;
  xpPerHour: string;
  atrasadosTarget: string;
  activeBonuses: BonusId[];
};

export type XpInput = {
  target: XpTarget;
  currentLevel: number;
  xpInLevel: number;
  targetLevel: number;
  xpPerHour: number;
  atrasadosTarget: number;
  activeBonuses: BonusId[];
};

export type WhatIf = {
  bonus: XpBonus;
  hours: number;
  savedHours: number;
};

export type XpPlan = {
  ok: true;
  xpNeeded: number;
  levels: number;
  hours: number;
  nextLevel: number;
  xpToNextLevel: number;
  hoursToNextLevel: number;
  atrasadosActive: boolean;
  whatIf: WhatIf[];
};

export type XpError = {
  ok: false;
  message: string;
};
