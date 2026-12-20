import type { TFunction } from 'i18next';
import type { Row, SheetOptions } from 'write-excel-file/browser';
import enUS from '../i18n/locales/en_US.json';
import esES from '../i18n/locales/es_ES.json';
import ptBR from '../i18n/locales/pt_BR.json';
import { defaultTeamState, isArena, readRoleCounts } from './storage';
import { DEFAULT_BAND_SIZE, ROLES, ROLE_LABELS, clampBandSize } from './team';
import type {
  Arena, MergeResult, ReadSheet, Role, RosterEntry, SheetCell, SheetImport, SheetSettings, TeamCandidate, TeamState,
} from './types';
import { ARENA_IDS, parseFicha } from './utils';

// A marca na aba de configurações diz que a planilha saiu deste site, e em qual versão do formato.
export const SHEET_FORMAT = 'calculadora-pokeidle';
export const SHEET_VERSION = 1;
export const SHEET_MARKER = `${SHEET_FORMAT} v${SHEET_VERSION}`;
export const NUMBER_FORMAT = '#,##0';

// As colunas são lidas pela posição, não pelo título: assim uma planilha exportada em inglês
// abre no site em português. Nome, Shiny e Poder são só para quem abre no Excel; o site
// tira tudo isso da ficha de novo.
export const COLUMNS = ['name', 'shiny', 'tag', 'level', 'role', 'zMove', 'aoe', 'power', 'ficha'] as const;
export type ColumnId = (typeof COLUMNS)[number];
const COLUMN_WIDTHS: Record<ColumnId, number> = {
  name: 18,
  shiny: 8,
  tag: 18,
  level: 10,
  role: 12,
  zMove: 9,
  aoe: 9,
  power: 12,
  ficha: 60,
};
const columnIndex = (column: ColumnId): number => COLUMNS.indexOf(column);

// Linhas da aba de configurações, na ordem; a primeira linha da aba é o título.
export const SETTING_ROWS = ['arena', 'tank', 'bruiser', 'carry', 'band', 'format'] as const;
export type SettingRow = (typeof SETTING_ROWS)[number];
const settingIndex = (setting: SettingRow): number => SETTING_ROWS.indexOf(setting) + 1;

export type ExportSheet = SheetOptions<Blob> & { data: Row[] };

const header = (value: string) => ({ value, fontWeight: 'bold' as const });

// ---------- Exportar ----------

export const buildTeamSheets = (
  state: TeamState,
  candidates: TeamCandidate[],
  translate: TFunction,
): ExportSheet[] => {
  const byId = new Map(candidates.map((candidate) => [candidate.entry.id, candidate]));
  const yesNo = (value: boolean): string => translate(value ? 'team.sheet.yes' : 'team.sheet.no');
  const pokemonRows: Row[] = state.roster.map((entry) => {
    const candidate = byId.get(entry.id);
    return [
      candidate?.pokemon.name ?? '',
      candidate ? yesNo(candidate.pokemon.shiny) : '',
      entry.tag,
      { value: entry.level, format: NUMBER_FORMAT },
      entry.role ? ROLE_LABELS[entry.role] : translate('team.sheet.automatic'),
      yesNo(entry.zMove),
      yesNo(entry.aoe),
      candidate ? { value: Math.round(candidate.power), format: NUMBER_FORMAT } : null,
      entry.text,
    ];
  });
  const settingValues: Record<SettingRow, Row[number]> = {
    arena: translate(`arenas.${state.arena}.label`),
    tank: state.roleCounts.tank,
    bruiser: state.roleCounts.bruiser,
    carry: state.roleCounts.carry,
    band: state.bandSize,
    format: SHEET_MARKER,
  };
  return [
    {
      sheet: translate('team.sheet.pokemonSheet'),
      data: [COLUMNS.map((column) => header(translate(`team.sheet.columns.${column}`))), ...pokemonRows],
      columns: COLUMNS.map((column) => ({ width: COLUMN_WIDTHS[column] })),
      stickyRowsCount: 1,
    },
    {
      sheet: translate('team.sheet.settingsSheet'),
      data: [
        [header(translate('team.sheet.settings.setting')), header(translate('team.sheet.settings.value'))],
        ...SETTING_ROWS.map((setting) => [translate(`team.sheet.settings.${setting}`), settingValues[setting]]),
      ],
      columns: [{ width: 32 }, { width: 60 }],
      stickyRowsCount: 1,
    },
  ];
};

// "time-pokeidle-2026-12-20.xlsx": a data do dia separa uma cópia da outra.
export const sheetFileName = (baseName: string, date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${baseName}-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.xlsx`;
};

// ---------- Importar ----------

const LOCALES = [ptBR, enUS, esES];
const YES_VALUES = ['sim', 'yes', 'sí', 'si', 'true', 'x', '1'];

const normalize = (value: string): string => value.trim().toLocaleLowerCase();

const cellText = (cell: SheetCell | undefined): string => {
  if (cell === null || cell === undefined) return '';
  if (cell instanceof Date) return '';
  return String(cell);
};

// Aceita "sim", "yes" e "sí" (a planilha pode ter vindo de outro idioma) e o VERDADEIRO do Excel.
export const readYes = (cell: SheetCell | undefined): boolean => {
  if (typeof cell === 'boolean') return cell;
  return YES_VALUES.includes(normalize(cellText(cell)));
};

// "1.276" ou "1,276" escritos à mão também valem: só os dígitos contam.
export const readLevel = (cell: SheetCell | undefined): number | null => {
  if (typeof cell === 'number') return Number.isFinite(cell) && cell >= 1 ? Math.floor(cell) : null;
  const digits = cellText(cell).replace(/[^\d]/g, '');
  if (!digits) return null;
  const level = Number(digits);
  return level >= 1 ? level : null;
};

export const readRole = (cell: SheetCell | undefined): Role | null => {
  const text = normalize(cellText(cell));
  return ROLES.find((role) => role === text || normalize(ROLE_LABELS[role]) === text) ?? null;
};

// A arena vem com o nome no idioma de quem exportou; o id ("pvp") também vale.
export const readArena = (cell: SheetCell | undefined): Arena | null => {
  const text = normalize(cellText(cell));
  if (isArena(text)) return text;
  return ARENA_IDS.find((arena) => LOCALES.some((locale) => normalize(locale.arenas[arena].label) === text)) ?? null;
};

const readCount = (cell: SheetCell | undefined): number => {
  if (cellText(cell).trim() === '') return -1;
  const count = typeof cell === 'number' ? cell : Number(cellText(cell));
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : -1;
};

const findSettingsSheet = (sheets: ReadSheet[]): ReadSheet | undefined =>
  sheets.find((sheet) => sheet.data.some((row) => normalize(cellText(row[1])) === normalize(SHEET_MARKER)));

const readSettings = (sheet: ReadSheet): SheetSettings => {
  const value = (setting: SettingRow) => sheet.data[settingIndex(setting)]?.[1];
  const defaults = defaultTeamState();
  const counts = Object.fromEntries(ROLES.map((role) => [role, readCount(value(role))]));
  const band = readCount(value('band'));
  return {
    arena: readArena(value('arena')) ?? defaults.arena,
    // Uma contagem ilegível invalida o conjunto: volta à composição padrão (ver storage).
    roleCounts: Object.values(counts).some((count) => count < 0) ? defaults.roleCounts : readRoleCounts(counts),
    bandSize: band > 0 ? clampBandSize(band) : DEFAULT_BAND_SIZE,
  };
};

// Lê as abas exportadas: a primeira é a lista, a que tem a marca é a das configurações.
// Linhas em branco são puladas; linhas sem ficha válida são contadas e ignoradas;
// a mesma ficha duas vezes entra uma só.
export const parseTeamSheets = (
  sheets: ReadSheet[],
  makeId: () => string = () => crypto.randomUUID(),
): SheetImport => {
  const settingsSheet = findSettingsSheet(sheets);
  const pokemonSheet = sheets.find((sheet) => sheet !== settingsSheet);
  if (!settingsSheet || !pokemonSheet) return { ok: false, reason: 'notOurs' };

  const entries: RosterEntry[] = [];
  let duplicates = 0;
  let invalid = 0;
  pokemonSheet.data.slice(1).forEach((row) => {
    if (row.every((cell) => cellText(cell).trim() === '')) return;
    const text = cellText(row[columnIndex('ficha')]).trim();
    const pokemon = text ? parseFicha(text) : null;
    if (!pokemon) {
      invalid += 1;
      return;
    }
    if (entries.some((entry) => entry.text === text)) {
      duplicates += 1;
      return;
    }
    entries.push({
      id: makeId(),
      text,
      tag: cellText(row[columnIndex('tag')]).trim(),
      level: readLevel(row[columnIndex('level')]) ?? pokemon.level,
      zMove: readYes(row[columnIndex('zMove')]),
      aoe: readYes(row[columnIndex('aoe')]),
      role: readRole(row[columnIndex('role')]),
    });
  });
  if (entries.length === 0) return { ok: false, reason: 'empty' };
  return { ok: true, entries, settings: readSettings(settingsSheet), duplicates, invalid };
};

// Juntar: as fichas novas entram no fim; a mesma ficha que já está na lista fica de fora.
export const mergeRoster = (current: RosterEntry[], imported: RosterEntry[]): MergeResult => {
  const known = new Set(current.map((entry) => entry.text));
  const added = imported.filter((entry) => !known.has(entry.text));
  return { roster: [...current, ...added], added: added.length, duplicates: imported.length - added.length };
};

// Substituir: lista e configurações passam a ser as da planilha.
export const replaceTeam = (entries: RosterEntry[], settings: SheetSettings): TeamState => ({
  roster: entries,
  ...settings,
});
