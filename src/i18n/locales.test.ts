import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../utils/language';
import { resources } from './i18n';

type Tree = { [key: string]: string | readonly string[] | Tree };

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

// Achata a árvore em "a.b.c" → texto; as listas (notas) viram "a.b.0", "a.b.1"…
const flatten = (tree: Tree, prefix = ''): Record<string, string> =>
  Object.entries(tree).reduce<Record<string, string>>((flat, [key, value]) => {
    const path = `${prefix}${key}`;
    if (typeof value === 'string') return { ...flat, [path]: value };
    if (Array.isArray(value)) {
      return { ...flat, ...Object.fromEntries(value.map((item, index) => [`${path}.${index}`, item])) };
    }
    return { ...flat, ...flatten(value as Tree, `${path}.`) };
  }, {});

const textsOf = (language: (typeof LANGUAGES)[number]) => flatten(resources[language].translation as unknown as Tree);

const baseKeys = (texts: Record<string, string>): string[] =>
  [...new Set(Object.keys(texts).map((key) => key.replace(PLURAL_SUFFIX, '')))].sort();

const variablesOf = (text: string): string[] =>
  [...text.matchAll(/\{\{\s*([\w]+)/g)].map((match) => match[1]).sort();

const tagsOf = (text: string): string[] => [...text.matchAll(/<(\w+)\s*\/?>/g)].map((match) => match[1]).sort();

describe('textos traduzidos', () => {
  const portuguese = textsOf('pt-BR');

  it.each(LANGUAGES)('%s tem as mesmas chaves do português', (language) => {
    expect(baseKeys(textsOf(language))).toEqual(baseKeys(portuguese));
  });

  it.each(LANGUAGES)('%s usa as mesmas variáveis e marcações em cada texto', (language) => {
    const texts = textsOf(language);
    Object.entries(portuguese).forEach(([key, text]) => {
      const sameKey = texts[key] ?? texts[key.replace(PLURAL_SUFFIX, '_other')];
      expect(sameKey, key).toBeDefined();
      expect(variablesOf(sameKey), key).toEqual(variablesOf(text));
      expect(tagsOf(sameKey), key).toEqual(tagsOf(text));
    });
  });

  it.each(LANGUAGES)('%s tem todas as formas de plural que o idioma pede', (language) => {
    const texts = textsOf(language);
    const categories = new Intl.PluralRules(language).resolvedOptions().pluralCategories;
    const pluralKeys = new Set(Object.keys(texts).filter((key) => PLURAL_SUFFIX.test(key)).map((key) => key.replace(PLURAL_SUFFIX, '')));
    pluralKeys.forEach((key) => {
      categories.forEach((category) => expect(texts[`${key}_${category}`], `${key}_${category}`).toBeDefined());
    });
  });

  it.each(LANGUAGES)('%s não tem texto vazio', (language) => {
    Object.entries(textsOf(language)).forEach(([key, text]) => expect(text.trim(), key).not.toBe(''));
  });
});
