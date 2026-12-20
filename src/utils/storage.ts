import { DEFAULT_BAND_SIZE, DEFAULT_ROLE_COUNTS, ROLES, TEAM_SIZE, clampBandSize } from './team';
import type { Arena, Role, RoleCounts, RosterEntry, TeamState } from './types';
import { ARENA_IDS } from './utils';

export const STORAGE_KEY = 'calculadora-pokeidle:time';
export const STORAGE_VERSION = 1;

type StorageReader = Pick<Storage, 'getItem'>;
type StorageWriter = Pick<Storage, 'setItem'>;

export const defaultTeamState = (): TeamState => ({
  roster: [],
  roleCounts: { ...DEFAULT_ROLE_COUNTS },
  arena: 'pvp',
  bandSize: DEFAULT_BAND_SIZE,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isRole = (value: unknown): value is Role => ROLES.includes(value as Role);

export const isArena = (value: unknown): value is Arena => typeof value === 'string' && (ARENA_IDS as unknown[]).includes(value);

const readEntry = (value: unknown): RosterEntry | null => {
  if (!isRecord(value)) return null;
  const { id, text, tag, level, zMove, aoe, role } = value;
  if (typeof id !== 'string' || typeof text !== 'string' || typeof level !== 'number' || level < 1) return null;
  return {
    id,
    text,
    tag: typeof tag === 'string' ? tag : '',
    level: Math.floor(level),
    zMove: zMove === true,
    aoe: aoe === true,
    role: isRole(role) ? role : null,
  };
};

export const readRoleCounts = (value: unknown): RoleCounts => {
  if (!isRecord(value)) return { ...DEFAULT_ROLE_COUNTS };
  const counts = Object.fromEntries(ROLES.map((role) => {
    const count = value[role];
    return [role, typeof count === 'number' && count >= 0 ? Math.floor(count) : 0];
  })) as RoleCounts;
  const total = ROLES.reduce((sum, role) => sum + counts[role], 0);
  return total <= TEAM_SIZE ? counts : { ...DEFAULT_ROLE_COUNTS };
};

// Lê o que foi salvo; dado corrompido ou de outra versão volta ao padrão, sem quebrar a página.
export const deserializeTeam = (raw: string | null): TeamState => {
  if (!raw) return defaultTeamState();
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.version !== STORAGE_VERSION) return defaultTeamState();
    const roster = Array.isArray(data.roster)
      ? data.roster.map(readEntry).filter((entry): entry is RosterEntry => entry !== null)
      : [];
    return {
      roster,
      roleCounts: readRoleCounts(data.roleCounts),
      arena: isArena(data.arena) ? data.arena : 'pvp',
      bandSize: typeof data.bandSize === 'number' ? clampBandSize(data.bandSize) : DEFAULT_BAND_SIZE,
    };
  } catch {
    return defaultTeamState();
  }
};

export const serializeTeam = (state: TeamState): string => JSON.stringify({ version: STORAGE_VERSION, ...state });

// Alguns navegadores (modo privado, cookies bloqueados) dão erro só de acessar o localStorage.
export const browserStorage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export const loadTeam = (storage: StorageReader | null): TeamState => {
  if (!storage) return defaultTeamState();
  try {
    return deserializeTeam(storage.getItem(STORAGE_KEY));
  } catch {
    return defaultTeamState();
  }
};

// Navegador sem espaço ou em modo privado: segue funcionando, só não salva.
export const saveTeam = (state: TeamState, storage: StorageWriter | null): boolean => {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, serializeTeam(state));
    return true;
  } catch {
    return false;
  }
};
