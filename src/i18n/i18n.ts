import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { formatNumber } from '../utils/utils';
import { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_STORAGE_KEY, toSupportedLanguage } from '../utils/language';
import type { Language } from '../utils/language';
import enUS from './locales/en_US.json';
import esES from './locales/es_ES.json';
import ptBR from './locales/pt_BR.json';

export const resources = {
  'pt-BR': { translation: ptBR },
  'en-US': { translation: enUS },
  'es-ES': { translation: esES },
} as const;

// O idioma vem da escolha salva neste navegador; sem ela, do idioma do navegador; sem nenhum dos dois, pt-BR.
// Os textos estão todos no pacote, então a inicialização é síncrona: a primeira tela já sai traduzida.
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...LANGUAGES],
    load: 'currentOnly',
    initAsync: false,
    interpolation: { escapeValue: false }, // o React já escapa o texto
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
      convertDetectedLanguage: toSupportedLanguage,
    },
  });

// {{valor, integer}} nos textos: arredonda e formata no padrão do idioma (1.273 / 1,273).
i18n.services.formatter?.add('integer', (value: number, language?: string) => formatNumber(value, toSupportedLanguage(language)));

export const currentLanguage = (): Language => toSupportedLanguage(i18n.resolvedLanguage ?? i18n.language);

// A página acompanha o idioma: o atributo lang (leitores de tela, hifenização), o título da aba e a descrição.
const syncDocument = () => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = currentLanguage();
  document.title = i18n.t('app.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('app.description'));
};
syncDocument();
i18n.on('languageChanged', syncDocument);

export default i18n;
