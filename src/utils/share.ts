import { LANGUAGE_PATHS } from './language';
import type { Language } from './language';

// ---------- Compartilhar o site ----------

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export type ShareContent = {
  title: string;
  text: string;
  url: string;
};

// O que o navegador oferece: a janela de compartilhar do sistema e/ou a área de transferência.
export type ShareTools = {
  share?: (content: ShareContent) => Promise<void>;
  copy?: (text: string) => Promise<void>;
};

// O link é o da home no idioma aberto (/, /en/, /es/), para a prévia sair nesse idioma.
export const shareLink = (origin: string, language: Language): string => `${origin}${LANGUAGE_PATHS[language]}`;

const isCancel = (error: unknown): boolean => error instanceof Error && error.name === 'AbortError';

// Tenta a janela do sistema; se não houver ou der erro (que não seja a pessoa fechar), copia o link.
export const shareSite = async (content: ShareContent, tools: ShareTools): Promise<ShareResult> => {
  if (tools.share) {
    try {
      await tools.share(content);
      return 'shared';
    } catch (error) {
      if (isCancel(error)) return 'cancelled';
    }
  }
  if (!tools.copy) return 'failed';
  try {
    await tools.copy(content.url);
    return 'copied';
  } catch {
    return 'failed';
  }
};
