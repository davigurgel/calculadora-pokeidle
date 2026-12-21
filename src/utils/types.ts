// Onde o pokemon vai lutar: cada lugar tem a sua régua de nível (ver wiki).
export type Arena = 'hunt' | 'pvp' | 'guerra' | 'showdown';

// Qual nível entra na conta: o de cada ficha ou um nível igual para todos.
export type LevelMode = 'ficha' | 'igual';


export type CombatStat = 'HP' | 'ATK' | 'DEF' | 'SP.ATK' | 'SP.DEF';
export type Stat = CombatStat | 'SPD';

export type Card = {
  text: string;
  tag: string;
};

// Tudo o que a aba Comparar guarda: o botão Limpar volta para o estado inicial disso.
export type CompareState = {
  cards: Card[];
  arena: Arena;
  levelMode: LevelMode;
  levelInput: string;
};

export type CardStatus = {
  ok: boolean;
  text: string;
};

export type Pokemon = {
  level: number;
  stats: Record<Stat, number>;
  baseStats: Record<Stat, number>;
  name: string;
  dexNumber: number | null;
  types: string[];
  shiny: boolean;
  potency: number | null;
  power: number | null;
  grade: number | null; // Nota da Calculadora, de 0 a 10; lendário e mítico não têm
  zMove: boolean;
  aoe: boolean;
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

export type TabId = 'comparar' | 'xp' | 'time';

// ---------- XP ----------

// Quem sobe: o treinador e o pokemon ativo têm níveis e bônus separados (ver wiki, Níveis e XP).
export type XpTarget = 'treinador' | 'pokemon';

export type BonusId = 'xpBoost' | 'xpBoostPokemon' | 'vip' | 'guild' | 'twitch' | 'kick' | 'sacrificio' | 'atrasados';

export type XpBonus = {
  id: BonusId;
  multiplier: number;
  appliesTo: XpTarget[];
};

// Como o progresso dentro do nível é informado: em % (o que o jogo mostra) ou em XP.
export type ProgressUnit = 'percent' | 'xp';

export type XpFormValues = {
  target: XpTarget;
  currentLevel: string;
  levelProgress: string;
  progressUnit: ProgressUnit;
  targetLevel: string;
  xpPerHour: string;
  atrasadosTarget: string;
  activeBonuses: BonusId[];
};

export type XpInput = {
  target: XpTarget;
  currentLevel: number;
  levelProgress: number;
  progressUnit: ProgressUnit;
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
  // Produto dos bônus ligados agora (o Atrasados entra com o multiplicador do nível atual).
  activeMultiplier: number;
  baseXpPerHour: number;
  whatIf: WhatIf[];
};

export type XpErrorReason = 'currentLevel' | 'targetLevel' | 'xpInLevel' | 'levelPercent' | 'xpPerHour' | 'atrasadosTarget';

// Os utils não escrevem texto: o erro diz o motivo, e a tela traduz (xp.errors.<reason>).
export type XpError = {
  ok: false;
  reason: XpErrorReason;
  level?: number;
  xp?: number;
};

// ---------- Time ----------

export type Role = 'tank' | 'bruiser' | 'carry';

// Alcance no tabuleiro do PvP: 0 é corpo a corpo; 2, 3 e 4 são casas de distância.
export type Range = 0 | 2 | 3 | 4;

// Quantas vagas de cada função; o que sobra até 5 são vagas livres.
export type RoleCounts = Record<Role, number>;

export type RosterEntry = {
  id: string;
  text: string;
  tag: string;
  level: number;
  zMove: boolean;
  aoe: boolean;
  role: Role | null; // null: usa a função sugerida
};

export type TeamState = {
  roster: RosterEntry[];
  roleCounts: RoleCounts;
  arena: Arena;
  bandSize: number;
};

export type TeamCandidate = {
  entry: RosterEntry;
  pokemon: Pokemon;
  level: number;
  role: Role;
  range: Range;
  power: number;
  score: number; // o que decide a ordem: o ⚔, ou ⚔ × bando com AoE na hunt
  blockers: ShowdownBlocker[];
};

export type TeamMember = {
  candidate: TeamCandidate;
  slot: Role | 'livre';
  outOfRole: boolean;
};

export type Advice =
  | { kind: 'inTeam' }
  | { kind: 'enters'; level: number; replaces: TeamCandidate[] }
  | { kind: 'blocked'; reasons: ShowdownBlocker[] }
  | { kind: 'never' };

export type TeamPlan = {
  candidates: TeamCandidate[];
  team: TeamMember[];
  advice: Record<string, Advice>;
  invalidIds: string[];
};

export type RemovedEntry = {
  entry: RosterEntry;
  index: number;
  label: string;
};

export type ToastData = {
  id: number;
  title: string;
  message: string;
};

// O que o "Desfazer" do aviso desfaz: a última remoção ou a última importação.
export type UndoAction =
  | { kind: 'remove'; removed: RemovedEntry }
  | { kind: 'import'; previous: TeamState };

// ---------- Planilha ----------

// O formato de célula que a leitura da planilha devolve (texto, número, booleano, data ou vazio).
export type SheetCell = string | number | boolean | Date | null;

export type ReadSheet = {
  sheet: string;
  data: SheetCell[][];
};

export type SheetSettings = {
  arena: Arena;
  roleCounts: RoleCounts;
  bandSize: number;
};

export type SheetErrorReason = 'notOurs' | 'empty';

export type SheetImport =
  | { ok: true; entries: RosterEntry[]; settings: SheetSettings; duplicates: number; invalid: number }
  | { ok: false; reason: SheetErrorReason };

export type MergeResult = {
  roster: RosterEntry[];
  added: number;
  duplicates: number;
};

export type AddErrorReason = 'invalid' | 'duplicate';

export type AddResult =
  | { ok: true; entry: RosterEntry }
  | { ok: false; reason: AddErrorReason };

// Por que um pokemon não pode lutar no Showdown; o texto fica em team.blockers.<código>.
export type ShowdownBlocker = 'shiny' | 'p5' | 'outland' | 'zMove' | 'aoe';
