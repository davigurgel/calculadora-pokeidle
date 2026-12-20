import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY, defaultTeamState, deserializeTeam, loadTeam, saveTeam, serializeTeam,
} from './storage';
import type { TeamState } from './types';

const state: TeamState = {
  roster: [{ id: 'a', text: 'ficha', tag: 'alt', level: 1273, zMove: true, aoe: false, role: 'tank' }],
  roleCounts: { tank: 2, bruiser: 1, carry: 1 },
  arena: 'guerra',
  bandSize: 8,
};

const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
};

describe('salvar e ler o time', () => {
  it('volta igual ao que foi salvo', () => {
    const storage = memoryStorage();
    expect(saveTeam(state, storage)).toBe(true);
    expect(loadTeam(storage)).toEqual(state);
  });

  it('usa a chave do projeto', () => {
    const storage = memoryStorage();
    saveTeam(state, storage);
    expect(storage.getItem(STORAGE_KEY)).toBe(serializeTeam(state));
  });

  it('sem nada salvo, começa do padrão', () => {
    expect(deserializeTeam(null)).toEqual(defaultTeamState());
    expect(defaultTeamState()).toEqual({ roster: [], roleCounts: { tank: 1, bruiser: 2, carry: 2 }, arena: 'pvp', bandSize: 5 });
  });

  it('dado corrompido ou de outra versão volta ao padrão', () => {
    expect(deserializeTeam('{ não é json')).toEqual(defaultTeamState());
    expect(deserializeTeam(JSON.stringify({ version: 99, roster: [] }))).toEqual(defaultTeamState());
    expect(deserializeTeam('[]')).toEqual(defaultTeamState());
  });

  it('descarta só os pokemon inválidos e corrige campos ruins', () => {
    const raw = JSON.stringify({
      version: 1,
      roster: [
        state.roster[0],
        { id: 'sem-texto', level: 10 },
        { id: 'b', text: 'outra', level: 50.7, role: 'mago', zMove: 'sim' },
      ],
      roleCounts: { tank: 9, bruiser: 9, carry: 9 },
      arena: 'lua',
      bandSize: 500,
    });
    expect(deserializeTeam(raw)).toEqual({
      roster: [
        state.roster[0],
        { id: 'b', text: 'outra', tag: '', level: 50, zMove: false, aoe: false, role: null },
      ],
      roleCounts: { tank: 1, bruiser: 2, carry: 2 },
      arena: 'pvp',
      bandSize: 30,
    });
  });

  it('lista salva antes do campo do bando ganha o padrão', () => {
    const raw = JSON.stringify({ version: 1, roster: [], roleCounts: { tank: 1, bruiser: 2, carry: 2 }, arena: 'hunt' });
    expect(deserializeTeam(raw).bandSize).toBe(5);
  });

  it('não quebra se o navegador bloquear o armazenamento', () => {
    const blocked = {
      getItem: () => { throw new Error('bloqueado'); },
      setItem: () => { throw new Error('cheio'); },
    };
    expect(loadTeam(blocked)).toEqual(defaultTeamState());
    expect(saveTeam(state, blocked)).toBe(false);
    expect(loadTeam(null)).toEqual(defaultTeamState());
    expect(saveTeam(state, null)).toBe(false);
  });
});
