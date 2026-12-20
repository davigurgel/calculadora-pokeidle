import { describe, expect, it } from 'vitest';
import { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_NAMES, isLanguage, toSupportedLanguage } from './language';

describe('idiomas', () => {
  it('são pt-BR, en-US e es-ES, com pt-BR como padrão', () => {
    expect(LANGUAGES).toEqual(['pt-BR', 'en-US', 'es-ES']);
    expect(DEFAULT_LANGUAGE).toBe('pt-BR');
  });

  it('cada idioma tem o nome na própria língua', () => {
    expect(LANGUAGE_NAMES).toEqual({ 'pt-BR': 'Português', 'en-US': 'English', 'es-ES': 'Español' });
  });

  it('reconhece só os idiomas do site', () => {
    expect(isLanguage('en-US')).toBe(true);
    expect(isLanguage('en')).toBe(false);
  });

  it('leva a variante do navegador para o idioma da mesma língua', () => {
    expect(toSupportedLanguage('en')).toBe('en-US');
    expect(toSupportedLanguage('en-GB')).toBe('en-US');
    expect(toSupportedLanguage('es-MX')).toBe('es-ES');
    expect(toSupportedLanguage('pt-PT')).toBe('pt-BR');
    expect(toSupportedLanguage('pt_BR')).toBe('pt-BR');
  });

  it('língua que o site não tem, ou nenhuma, cai no português', () => {
    expect(toSupportedLanguage('fr-FR')).toBe('pt-BR');
    expect(toSupportedLanguage(undefined)).toBe('pt-BR');
    expect(toSupportedLanguage('')).toBe('pt-BR');
  });
});
