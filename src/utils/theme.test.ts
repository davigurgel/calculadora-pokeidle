import { describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import {
  THEMES, THEME_STORAGE_KEY, initialTheme, isTheme, readStoredTheme, schemeOf, storeTheme, systemTheme, toggleTheme,
} from './theme';

const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
};

const brokenStorage = {
  getItem: (): string | null => { throw new Error('bloqueado'); },
  setItem: () => { throw new Error('bloqueado'); },
};

describe('script do index.html', () => {
  // O script roda antes do React para não piscar o tema: precisa conhecer os mesmos temas e a mesma chave.
  it('usa a mesma chave e conhece todos os temas', () => {
    expect(indexHtml).toContain(`'${THEME_STORAGE_KEY}'`);
    THEMES.forEach((theme) => expect(indexHtml).toContain(`'${theme.id}'`));
  });
});

describe('temas', () => {
  it('tem pelo menos um tema claro e um escuro', () => {
    expect(THEMES.some((theme) => theme.scheme === 'light')).toBe(true);
    expect(THEMES.some((theme) => theme.scheme === 'dark')).toBe(true);
  });

  it('reconhece só os temas que existem', () => {
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('sepia')).toBe(false);
    expect(isTheme(null)).toBe(false);
  });

  it('sabe se o tema é claro ou escuro', () => {
    expect(schemeOf('light')).toBe('light');
    expect(schemeOf('dark')).toBe('dark');
  });

  it('segue o sistema quando não há escolha salva', () => {
    expect(systemTheme(true)).toBe('dark');
    expect(initialTheme(null, true)).toBe('dark');
    expect(initialTheme(null, false)).toBe('light');
  });

  it('a escolha salva vale mais que o sistema', () => {
    expect(initialTheme('light', true)).toBe('light');
    expect(initialTheme('dark', false)).toBe('dark');
  });

  it('tema salvo que não existe mais volta para o do sistema', () => {
    expect(initialTheme('sepia', true)).toBe('dark');
  });

  it('o switch alterna entre claro e escuro', () => {
    expect(toggleTheme('light')).toBe('dark');
    expect(toggleTheme('dark')).toBe('light');
  });

  it('salva e lê a escolha com a chave do projeto', () => {
    const storage = memoryStorage();
    expect(storeTheme('dark', storage)).toBe(true);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(readStoredTheme(storage)).toBe('dark');
  });

  it('localStorage bloqueado não quebra a página', () => {
    expect(readStoredTheme(brokenStorage)).toBeNull();
    expect(readStoredTheme(null)).toBeNull();
    expect(storeTheme('dark', brokenStorage)).toBe(false);
    expect(storeTheme('dark', null)).toBe(false);
  });
});
