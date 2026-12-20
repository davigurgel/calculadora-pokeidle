import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import enUS from './src/i18n/locales/en_US.json';
import esES from './src/i18n/locales/es_ES.json';
import ptBR from './src/i18n/locales/pt_BR.json';
import { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_PATHS } from './src/utils/language';
import type { Language } from './src/utils/language';
import { pageHtml } from './src/utils/meta';
import type { MetaTexts } from './src/utils/meta';

type AppTexts = { app: { title: string; description: string; imageAlt: string } };

const LOCALES: Record<Language, AppTexts> = { 'pt-BR': ptBR, 'en-US': enUS, 'es-ES': esES };

const metaTexts = (language: Language): MetaTexts => {
  const { app } = LOCALES[language];
  return { title: app.title, description: app.description, imageAlt: app.imageAlt };
};

// A home em português fica na raiz; cada outro idioma ganha a sua cópia (en/index.html, es/index.html)
// com o título, a descrição e a imagem da prévia do link naquele idioma.
const pagesPerLanguage = (): Plugin => ({
  name: 'paginas-por-idioma',
  enforce: 'post',
  transformIndexHtml: (html) => pageHtml(html, DEFAULT_LANGUAGE, metaTexts(DEFAULT_LANGUAGE)),
  generateBundle(_options, bundle) {
    const home = bundle['index.html'];
    if (!home || home.type !== 'asset') throw new Error('index.html não saiu no build');
    const source = String(home.source);
    LANGUAGES.filter((language) => language !== DEFAULT_LANGUAGE).forEach((language) => {
      this.emitFile({
        type: 'asset',
        fileName: `${LANGUAGE_PATHS[language].slice(1)}index.html`,
        source: pageHtml(source, language, metaTexts(language)),
      });
    });
  },
});

export default defineConfig({
  plugins: [react(), pagesPerLanguage()],
  test: {
    setupFiles: ['src/test-setup.ts'],
  },
});
