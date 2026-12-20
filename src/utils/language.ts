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

// ---------- Endereço de cada idioma ----------

// Cada idioma tem a sua home, com a prévia do link (título, descrição e imagem) naquele idioma.
export const LANGUAGE_PATHS: Record<Language, string> = {
  'pt-BR': '/',
  'en-US': '/en/',
  'es-ES': '/es/',
};

// O idioma que o endereço pede; null na raiz ou num caminho desconhecido, que seguem a escolha salva.
export const languageFromPath = (pathname: string): Language | null => {
  const segment = pathname.split('/').find(Boolean)?.toLowerCase();
  if (!segment) return null;
  return LANGUAGES.find((language) => LANGUAGE_PATHS[language] === `/${segment}/`) ?? null;
};
