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
  quality: number | null; // de 0,8 a 1,8
  qualityRank: number | null; // "melhor que 74% dos nascimentos": 74
  ivTotal: number | null; // IV somado, de 6 a 192
  ivMax: number | null; // o máximo do IV somado que a ficha diz (192)
  refineTotal: number | null; // soma da coluna Refino; null quando a ficha não traz a coluna
  ivs: Record<Stat, number> | null; // IV de cada stat, de 1 a 32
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

export type TabId = 'comparar' | 'xp' | 'time' | 'mercado';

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

// ---------- Mercado ----------

export type Currency = 'coins' | 'gems';

// Um valor por stat, como veio da ficha da venda; null quando o jogo não mandou.
export type SaleStats = Record<Stat, number | null>;

// Uma venda de pokemon do Histórico global do Mercado, lida do repositório de dados do coletor.
// Nunca tem nick: o coletor já tira vendedor, comprador e quem capturou.
export type MarketSale = {
  id: number; // número da venda no jogo, sequencial
  at: number; // quando foi vendida, em ms
  species: string;
  level: number;
  currency: Currency;
  price: number;
  shiny: boolean;
  grade: number; // a nota do jogo, a mesma da Nota da Calculadora
  ivTotal: number;
  potency: number;
  quality: number;
  zMove: string | null; // o tipo do Z-Move (FIRE, ICE…); null sem Z-Move
  aoe: boolean;
  ivs: SaleStats;
  stats: SaleStats;
  refine: Record<CombatStat, number | null>;
  refineTotal: number;
};

// AoE e Z-Move vêm de 10 peças iguais, vendidas no Mercado (aba Fragmentos).
export type FragmentKind = 'zMove' | 'aoe';

// Uma venda de fragmento: o preço é o de uma peça (o lote dividido pela quantidade).
export type FragmentSale = {
  id: number;
  at: number;
  kind: FragmentKind;
  currency: Currency;
  price: number;
  quantity: number;
};

// As vendas que valem para um pokemon: as da família dele e as dos fragmentos de TM.
export type MarketData = {
  sales: MarketSale[];
  fragments: FragmentSale[];
};

export type PriceQuery = {
  species: string;
  level: number;
  shiny: boolean;
  potency: number | null;
  grade: number | null;
  zMove: boolean;
  aoe: boolean;
};

// O que um TM soma: 10 peças pelo preço do fragmento.
export type TmValue = {
  kind: FragmentKind;
  fragmentPrice: number;
  total: number;
  count: number; // vendas do fragmento usadas
  onSheet: boolean; // a ficha tem esse TM: entra no total
};

export type PriceRange = {
  median: number;
  low: number;
  high: number;
};

export type PriceEstimate = PriceRange & {
  currency: Currency;
  speciesCount: number; // vendas da mesma espécie
  familyCount: number; // vendas das outras espécies da família (cadeia evolutiva)
  distant: boolean; // nenhuma venda da própria espécie: o preço vem só da família
  lastSale: number; // quando foi a venda mais nova que entrou na conta, em ms
  rule: { grade: number; level: number }; // a regra de nota e nível do mercado (ver pricing.ts)
  base: PriceRange; // o pokemon sem TM
  tms: TmValue[]; // quanto cada TM sobe o preço, tenha a ficha ou não esse TM
  missingTms: FragmentKind[]; // TMs da ficha sem venda de fragmento nesta moeda
  // Vendas de verdade da espécie com os mesmos TMs, para comparar com a conta.
  sameTms: (PriceRange & { count: number }) | null;
  floor: { count: number; median: number } | null; // vendas por quase nada em Gemas (comprador de piso)
  sales: MarketSale[]; // as vendas da espécie (sem TM) que entraram na conta
  // Vendas da espécie (sem TM) para comparar com a ficha: a mais barata, a do meio e a mais cara.
  references: MarketSale[];
};

