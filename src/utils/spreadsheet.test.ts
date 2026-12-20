import readXlsxFile from 'read-excel-file/browser';
import writeXlsxFile from 'write-excel-file/browser';
import { describe, expect, it } from 'vitest';
import i18n from '../i18n/i18n';
import gengar from './fixtures/gengar.txt?raw';
import gengarEnglish from './fixtures/gengar.en.txt?raw';
import {
  COLUMNS, SHEET_MARKER, buildTeamSheets, mergeRoster, parseTeamSheets, readArena, readLevel, readRole, readYes,
  replaceTeam, sheetFileName,
} from './spreadsheet';
import { buildTeamPlan, createRosterEntry } from './team';
import type { ReadSheet, RosterEntry, SheetCell, TeamState } from './types';

const portuguese = i18n.getFixedT('pt-BR');
const english = i18n.getFixedT('en-US');

// Outra ficha válida: o mesmo Gengar com outro nível no texto.
const otherGengar = gengar.replace('- Nível: 1,273', '- Nível: 1,500');

const entryFrom = (text: string, id: string, patch: Partial<RosterEntry> = {}): RosterEntry => {
  const result = createRosterEntry(text, '', [], () => id);
  if (!result.ok) throw new Error('ficha de teste inválida');
  return { ...result.entry, ...patch };
};

const state: TeamState = {
  roster: [
    entryFrom(gengar, 'first', { tag: 'principal', role: 'carry', zMove: true }),
    entryFrom(otherGengar, 'second', { level: 900, aoe: true }),
    { id: 'broken', text: 'não é ficha', tag: '', level: 10, zMove: false, aoe: false, role: null },
  ],
  roleCounts: { tank: 2, bruiser: 1, carry: 1 },
  arena: 'guerra',
  bandSize: 12,
};

const sheetsOf = (team: TeamState, translate = portuguese) =>
  buildTeamSheets(team, buildTeamPlan(team.roster, team.roleCounts, team.arena, team.bandSize).candidates, translate);

const counter = () => {
  let next = 0;
  return () => {
    next += 1;
    return `id-${next}`;
  };
};

// O que a leitura devolveria: só os valores, sem a formatação das células.
const plainValue = (cell: unknown): SheetCell => {
  if (cell === null || cell === undefined) return null;
  if (typeof cell === 'object' && !(cell instanceof Date)) return (cell as { value: SheetCell }).value ?? null;
  return cell as SheetCell;
};
const asRead = (team: TeamState, translate = portuguese): ReadSheet[] =>
  sheetsOf(team, translate).map((sheet) => ({
    sheet: sheet.sheet ?? '',
    data: sheet.data.map((row) => row.map(plainValue)),
  }));

describe('montar a planilha', () => {
  it('a lista tem o título e uma linha por pokemon, na ordem das colunas', () => {
    const [pokemonSheet] = sheetsOf(state);
    expect(pokemonSheet.sheet).toBe('Pokemon');
    expect(pokemonSheet.data).toHaveLength(4);
    expect(pokemonSheet.data[0].map(plainValue)).toEqual([
      'Nome', 'Shiny', 'Identificação', 'Nível', 'Função', 'Z-Move', 'TM AoE', '⚔ estimado', 'Ficha (não edite)',
    ]);
    const first = pokemonSheet.data[1].map(plainValue);
    expect(first.slice(0, 7)).toEqual(['Gengar', 'sim', 'principal', 1273, 'Carry', 'sim', 'não']);
    expect(first[7]).toBeGreaterThan(0);
    expect(first[8]).toBe(state.roster[0].text);
    expect(pokemonSheet.data[2].map(plainValue)[4]).toBe('Automática');
    expect(pokemonSheet.stickyRowsCount).toBe(1);
    expect(pokemonSheet.columns).toHaveLength(COLUMNS.length);
  });

  it('a ficha inválida sai com nome e poder em branco, mas sai', () => {
    const broken = sheetsOf(state)[0].data[3].map(plainValue);
    expect(broken[0]).toBe('');
    expect(broken[7]).toBeNull();
    expect(broken[8]).toBe('não é ficha');
  });

  it('as configurações levam a arena pelo nome, as vagas, o bando e a marca', () => {
    const settings = sheetsOf(state)[1].data.map((row) => row.map(plainValue));
    expect(settings[0]).toEqual(['Configuração', 'Valor']);
    expect(settings.slice(1).map((row) => row[1])).toEqual([
      'Guerra de Guilds (comprime mais acima do 150)', 2, 1, 1, 12, SHEET_MARKER,
    ]);
  });

  it('escreve os títulos no idioma da tela', () => {
    const [pokemonSheet, settingsSheet] = sheetsOf(state, english);
    expect(settingsSheet.sheet).toBe('Settings');
    expect(pokemonSheet.data[1].map(plainValue)[1]).toBe('yes');
    expect(pokemonSheet.data[0].map(plainValue)[3]).toBe('Level');
  });

  it('o nome do arquivo leva a data', () => {
    expect(sheetFileName('time-pokeidle', new Date(2026, 0, 5))).toBe('time-pokeidle-2026-01-05.xlsx');
  });
});

describe('ler as células', () => {
  it('sim em qualquer idioma', () => {
    expect(['sim', 'Yes', ' sí ', 'SI', 'x', true].map((cell) => readYes(cell))).toEqual([true, true, true, true, true, true]);
    expect(['não', 'no', '', null, false].map((cell) => readYes(cell))).toEqual([false, false, false, false, false]);
  });

  it('nível em número ou texto com separador', () => {
    expect(readLevel(1273)).toBe(1273);
    expect(readLevel('1.273')).toBe(1273);
    expect(readLevel('1,273')).toBe(1273);
    expect(readLevel('')).toBeNull();
    expect(readLevel(0)).toBeNull();
  });

  it('função pelo nome ou automática', () => {
    expect(readRole('Tank')).toBe('tank');
    expect(readRole('carry')).toBe('carry');
    expect(readRole('Automática')).toBeNull();
    expect(readRole('Automatic')).toBeNull();
  });

  it('arena pelo id ou pelo nome em qualquer idioma', () => {
    expect(readArena('hunt')).toBe('hunt');
    expect(readArena(english('arenas.showdown.label'))).toBe('showdown');
    expect(readArena(i18n.getFixedT('es-ES')('arenas.guerra.label'))).toBe('guerra');
    expect(readArena('Coliseu')).toBeNull();
  });
});

describe('importar a planilha', () => {
  it('volta a mesma lista e as mesmas configurações', () => {
    const result = parseTeamSheets(asRead(state), counter());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.entries).toEqual([
      { ...state.roster[0], id: 'id-1' },
      { ...state.roster[1], id: 'id-2' },
    ]);
    expect(result.invalid).toBe(1);
    expect(result.duplicates).toBe(0);
    expect(result.settings).toEqual({ arena: 'guerra', roleCounts: state.roleCounts, bandSize: 12 });
  });

  it('lê uma planilha exportada em outro idioma', () => {
    const result = parseTeamSheets(asRead(state, english), counter());
    expect(result.ok && result.settings.arena).toBe('guerra');
    expect(result.ok && result.entries.map((entry) => entry.role)).toEqual(['carry', null]);
  });

  it('ficha repetida na planilha entra uma vez só', () => {
    const sheets = asRead(state);
    sheets[0].data.push([...sheets[0].data[1]]);
    const result = parseTeamSheets(sheets, counter());
    expect(result.ok && result.entries).toHaveLength(2);
    expect(result.ok && result.duplicates).toBe(1);
  });

  it('pula linhas em branco e usa o nível da ficha quando a célula está vazia', () => {
    const sheets = asRead({ ...state, roster: [state.roster[0]] });
    sheets[0].data[1][3] = null;
    sheets[0].data.push([null, null, null], ['', '  ']);
    const result = parseTeamSheets(sheets, counter());
    expect(result.ok && result.entries[0].level).toBe(1273);
    expect(result.ok && result.invalid).toBe(0);
  });

  it('configuração ilegível volta ao padrão', () => {
    const sheets = asRead(state);
    sheets[1].data[1][1] = 'Coliseu';
    sheets[1].data[2][1] = 'muitos';
    sheets[1].data[5][1] = 99;
    const result = parseTeamSheets(sheets, counter());
    expect(result.ok && result.settings).toEqual({
      arena: 'pvp', roleCounts: { tank: 1, bruiser: 2, carry: 2 }, bandSize: 30,
    });
  });

  it('vagas somando mais de 5 voltam ao padrão', () => {
    const sheets = asRead(state);
    sheets[1].data[2][1] = 5;
    const result = parseTeamSheets(sheets, counter());
    expect(result.ok && result.settings.roleCounts).toEqual({ tank: 1, bruiser: 2, carry: 2 });
  });

  it('recusa planilha sem a marca do site', () => {
    const sheets = asRead(state);
    sheets[1].data.pop();
    expect(parseTeamSheets(sheets, counter())).toEqual({ ok: false, reason: 'notOurs' });
    expect(parseTeamSheets([{ sheet: 'Plan1', data: [['Nome'], ['Gengar']] }], counter()))
      .toEqual({ ok: false, reason: 'notOurs' });
  });

  it('avisa quando nenhuma ficha é válida', () => {
    const sheets = asRead({ ...state, roster: [state.roster[2]] });
    expect(parseTeamSheets(sheets, counter())).toEqual({ ok: false, reason: 'empty' });
  });

  it('a ficha em inglês também entra', () => {
    const sheets = asRead({ ...state, roster: [entryFrom(gengarEnglish, 'english')] });
    const result = parseTeamSheets(sheets, counter());
    expect(result.ok && result.entries[0].text).toBe(gengarEnglish.trim());
  });
});

describe('juntar ou substituir', () => {
  it('juntar põe as novas no fim e deixa de fora as repetidas', () => {
    const current = [state.roster[0]];
    const imported = [{ ...state.roster[0], id: 'copy' }, { ...state.roster[1], id: 'new' }];
    expect(mergeRoster(current, imported)).toEqual({
      roster: [state.roster[0], { ...state.roster[1], id: 'new' }],
      added: 1,
      duplicates: 1,
    });
  });

  it('substituir troca lista e configurações', () => {
    const settings = { arena: 'hunt' as const, roleCounts: { tank: 0, bruiser: 0, carry: 5 }, bandSize: 7 };
    expect(replaceTeam([state.roster[1]], settings)).toEqual({ roster: [state.roster[1]], ...settings });
  });
});

describe('arquivo .xlsx de verdade', () => {
  it('o que sai do exportar volta igual no importar', async () => {
    const buffer = await writeXlsxFile(sheetsOf(state)).toArrayBuffer();
    const sheets = await readXlsxFile(buffer);
    expect(sheets.map((sheet) => sheet.sheet)).toEqual(['Pokemon', 'Configurações']);
    const result = parseTeamSheets(sheets, counter());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.entries.map((entry) => ({ ...entry, id: '' })))
      .toEqual(state.roster.slice(0, 2).map((entry) => ({ ...entry, id: '' })));
    expect(result.settings).toEqual({ arena: 'guerra', roleCounts: state.roleCounts, bandSize: 12 });
    expect(result.invalid).toBe(1);
  });
});
