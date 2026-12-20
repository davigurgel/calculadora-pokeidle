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
  pathname: string;
  hash: string;
};

// O link leva à aba aberta agora (#time, #xp…), sem parâmetros de busca.
export const shareLink = (address: PageAddress): string => `${address.origin}${address.pathname}${address.hash}`;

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
