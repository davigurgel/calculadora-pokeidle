import { describe, expect, it } from 'vitest';
import { LANGUAGE_PATHS, languageFromPath } from './language';
import { META_END, META_START, metaTags, pageHtml, pageUrl } from './meta';

const texts = { title: 'PokeIdle Calculator', description: 'Compare "pokemon" & more', imageAlt: 'Preview' };
const template = `<!doctype html>\n<html lang="pt-BR">\n<head>\n  ${META_START}\n  ${META_END}\n</head>\n<body></body>\n</html>`;

describe('endereço de cada idioma', () => {
  it('cada idioma tem a sua home', () => {
    expect(LANGUAGE_PATHS).toEqual({ 'pt-BR': '/', 'en-US': '/en/', 'es-ES': '/es/' });
    expect(pageUrl('en-US')).toBe('https://calculadora-pokeidle.vercel.app/en/');
  });

  it('o endereço diz o idioma; a raiz e caminhos desconhecidos não dizem', () => {
    expect(languageFromPath('/en/')).toBe('en-US');
    expect(languageFromPath('/es')).toBe('es-ES');
    expect(languageFromPath('/EN/index.html')).toBe('en-US');
    expect(languageFromPath('/')).toBeNull();
    expect(languageFromPath('/fr/')).toBeNull();
  });
});

describe('metadados de cada página', () => {
  it('as tags vêm no idioma da página, com a imagem dele e as outras versões ligadas', () => {
    const tags = metaTags('en-US', texts);
    expect(tags).toContain('<title>PokeIdle Calculator</title>');
    expect(tags).toContain('<link rel="canonical" href="https://calculadora-pokeidle.vercel.app/en/">');
    expect(tags).toContain('<meta property="og:image" content="https://calculadora-pokeidle.vercel.app/og-image-en.png">');
    expect(tags).toContain('<meta property="og:locale" content="en_US">');
    expect(tags).toContain('<meta property="og:locale:alternate" content="pt_BR">');
    expect(tags).not.toContain('<meta property="og:locale:alternate" content="en_US">');
    expect(tags).toContain('<link rel="alternate" hreflang="es-ES" href="https://calculadora-pokeidle.vercel.app/es/">');
    expect(tags).toContain('<link rel="alternate" hreflang="x-default" href="https://calculadora-pokeidle.vercel.app/">');
  });

  it('escapa aspas e & nos textos', () => {
    expect(metaTags('pt-BR', texts)).toContain('content="Compare &quot;pokemon&quot; &amp; more"');
  });

  it('troca o idioma do <html> e só o que está entre os marcadores', () => {
    const page = pageHtml(template, 'es-ES', texts);
    expect(page).toContain('<html lang="es-ES">');
    expect(page).toContain('og-image-es.png');
    expect(page).toContain(META_START);
    expect(page).toContain(META_END);
    expect(page.endsWith('<body></body>\n</html>')).toBe(true);
    // Aplicar de novo troca as tags em vez de somar.
    const again = pageHtml(page, 'en-US', texts);
    expect(again).not.toContain('og-image-es.png');
    expect(again.match(/<title>/g)).toHaveLength(1);
  });

  it('reclama de um index.html sem os marcadores', () => {
    expect(() => pageHtml('<html lang="pt-BR"></html>', 'pt-BR', texts)).toThrow();
  });
});
