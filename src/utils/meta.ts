import { LANGUAGES, LANGUAGE_PATHS, DEFAULT_LANGUAGE } from './language';
import type { Language } from './language';

// ---------- Metadados de cada página ----------

// Os robôs que montam a prévia do link (WhatsApp, Discord, X…) não rodam JavaScript:
// por isso o build gera uma página por idioma, cada uma com as tags no seu idioma.

export const SITE_URL = 'https://calculadora-pokeidle.vercel.app';

export const OG_IMAGES: Record<Language, string> = {
  'pt-BR': '/og-image.png',
  'en-US': '/og-image-en.png',
  'es-ES': '/og-image-es.png',
};

const OG_LOCALES: Record<Language, string> = {
  'pt-BR': 'pt_BR',
  'en-US': 'en_US',
  'es-ES': 'es_ES',
};

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export type MetaTexts = {
  title: string;
  description: string;
  imageAlt: string;
};

// Marcadores do index.html entre os quais entram as tags.
export const META_START = '<!-- metadados -->';
export const META_END = '<!-- /metadados -->';

const escapeAttribute = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const pageUrl = (language: Language): string => `${SITE_URL}${LANGUAGE_PATHS[language]}`;

export const metaTags = (language: Language, texts: MetaTexts): string => {
  const title = escapeAttribute(texts.title);
  const description = escapeAttribute(texts.description);
  const image = `${SITE_URL}${OG_IMAGES[language]}`;
  const others = LANGUAGES.filter((other) => other !== language);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${pageUrl(language)}">`,
    ...LANGUAGES.map((other) => `<link rel="alternate" hreflang="${other}" href="${pageUrl(other)}">`),
    `<link rel="alternate" hreflang="x-default" href="${pageUrl(DEFAULT_LANGUAGE)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${title}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${pageUrl(language)}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}">`,
    `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}">`,
    `<meta property="og:image:alt" content="${escapeAttribute(texts.imageAlt)}">`,
    `<meta property="og:locale" content="${OG_LOCALES[language]}">`,
    ...others.map((other) => `<meta property="og:locale:alternate" content="${OG_LOCALES[other]}">`),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
  ].map((line) => `  ${line}`).join('\n');
};

// Troca o idioma do <html> e as tags entre os marcadores; o resto da página fica igual.
export const pageHtml = (html: string, language: Language, texts: MetaTexts): string => {
  const start = html.indexOf(META_START);
  const end = html.indexOf(META_END);
  if (start < 0 || end < start) throw new Error('index.html sem os marcadores de metadados');
  const withTags = `${html.slice(0, start + META_START.length)}\n${metaTags(language, texts)}\n  ${html.slice(end)}`;
  return withTags.replace(/<html lang="[^"]*">/, `<html lang="${language}">`);
};
