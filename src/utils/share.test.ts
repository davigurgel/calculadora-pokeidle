import { describe, expect, it } from 'vitest';
import { shareLink, shareSite } from './share';

const content = { title: 'Calculadora', text: 'Venha ver', url: 'https://site.app/#time' };

const abortError = () => Object.assign(new Error('fechou'), { name: 'AbortError' });

describe('compartilhar', () => {
  it('o link leva à aba aberta, sem parâmetros de busca', () => {
    expect(shareLink({ origin: 'https://site.app', pathname: '/', hash: '#time' })).toBe('https://site.app/#time');
    expect(shareLink({ origin: 'https://site.app', pathname: '/', hash: '' })).toBe('https://site.app/');
  });

  it('usa a janela do sistema quando ela existe', async () => {
    const shared: unknown[] = [];
    const result = await shareSite(content, {
      share: async (data) => { shared.push(data); },
      copy: async () => { throw new Error('não devia copiar'); },
    });
    expect(result).toBe('shared');
    expect(shared).toEqual([content]);
  });

  it('a pessoa fechar a janela não copia nada', async () => {
    const copied: string[] = [];
    const result = await shareSite(content, {
      share: async () => { throw abortError(); },
      copy: async (text) => { copied.push(text); },
    });
    expect(result).toBe('cancelled');
    expect(copied).toEqual([]);
  });

  it('sem janela, ou se ela falhar, copia o link', async () => {
    const copied: string[] = [];
    const copy = async (text: string) => { copied.push(text); };
    expect(await shareSite(content, { copy })).toBe('copied');
    expect(await shareSite(content, { share: async () => { throw new Error('bloqueado'); }, copy })).toBe('copied');
    expect(copied).toEqual([content.url, content.url]);
  });

  it('sem nenhum dos dois, ou se a cópia falhar, avisa que falhou', async () => {
    expect(await shareSite(content, {})).toBe('failed');
    expect(await shareSite(content, { copy: async () => { throw new Error('sem permissão'); } })).toBe('failed');
  });
});
