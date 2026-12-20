// ---------- Idiomas do site ----------

export const LANGUAGES = ['pt-BR', 'en-US', 'es-ES'] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'pt-BR';

// Cada idioma aparece com o próprio nome, em qualquer idioma da página.
export const LANGUAGE_NAMES: Record<Language, string> = {
  'pt-BR': 'Português',
  'en-US': 'English',
  'es-ES': 'Español',
};
export const LANGUAGE_STORAGE_KEY = 'calculadora-pokeidle:idioma';

export const isLanguage = (value: string): value is Language => (LANGUAGES as readonly string[]).includes(value);

// O navegador manda "en", "en-GB", "es-MX", "pt-PT"…: cada um vai para o idioma do site da mesma língua.
export const toSupportedLanguage = (value: string | null | undefined): Language => {
  if (!value) return DEFAULT_LANGUAGE;
  if (isLanguage(value)) return value;
  const prefix = value.toLowerCase().split(/[-_]/)[0];
  return LANGUAGES.find((language) => language.toLowerCase().startsWith(`${prefix}-`)) ?? DEFAULT_LANGUAGE;
};
