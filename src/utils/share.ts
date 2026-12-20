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

type PageAddress = {
  origin: string;
};

// O link é sempre o da home do site, qualquer que seja a aba ou o caminho aberto.
export const shareLink = (address: PageAddress): string => `${address.origin}/`;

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
