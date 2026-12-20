import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { formatNumber } from '../utils/utils';
import {
  DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_PATHS, LANGUAGE_STORAGE_KEY, languageFromPath, toSupportedLanguage,
} from '../utils/language';
import type { Language } from '../utils/language';
import enUS from './locales/en_US.json';
import esES from './locales/es_ES.json';
import ptBR from './locales/pt_BR.json';

export const resources = {
  'pt-BR': { translation: ptBR },
  'en-US': { translation: enUS },
  'es-ES': { translation: esES },
} as const;

// O endereço /en/ ou /es/ manda: é o idioma da prévia do link que a pessoa abriu.
const pathDetector = {
  name: 'sitePath',
  lookup: () => (typeof window === 'undefined' ? undefined : languageFromPath(window.location.pathname) ?? undefined),
};
const detector = new LanguageDetector();
detector.addDetector(pathDetector);

// O idioma vem do endereço; na raiz, da escolha salva neste navegador; sem ela, do idioma do navegador;
// sem nenhum dos três, pt-BR.
// Os textos estão todos no pacote, então a inicialização é síncrona: a primeira tela já sai traduzida.
i18n
  .use(detector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...LANGUAGES],
    load: 'currentOnly',
    initAsync: false,
    interpolation: { escapeValue: false }, // o React já escapa o texto
    detection: {
      order: ['sitePath', 'localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
      convertDetectedLanguage: toSupportedLanguage,
    },
  });

// {{valor, integer}} nos textos: arredonda e formata no padrão do idioma (1.273 / 1,273).
i18n.services.formatter?.add('integer', (value: number, language?: string) => formatNumber(value, toSupportedLanguage(language)));

export const currentLanguage = (): Language => toSupportedLanguage(i18n.resolvedLanguage ?? i18n.language);

// A página acompanha o idioma: o atributo lang (leitores de tela, hifenização), o título da aba, a descrição
// e o endereço (/, /en/, /es/), que muda sem recarregar e mantém a aba aberta (#time…).
const syncDocument = () => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = currentLanguage();
  document.title = i18n.t('app.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('app.description'));
  const path = LANGUAGE_PATHS[currentLanguage()];
  if (window.location.pathname !== path) {
    window.history.replaceState(window.history.state, '', `${path}${window.location.search}${window.location.hash}`);
  }
};
syncDocument();
i18n.on('languageChanged', syncDocument);

export default i18n;
