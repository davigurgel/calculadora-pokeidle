import { useEffect, useState } from 'react';
import { browserStorage } from '../utils/storage';
import { DARK_QUERY, initialTheme, isTheme, readStoredTheme, storeTheme, systemTheme } from '../utils/theme';
import type { ThemeId } from '../utils/theme';

// Fora do navegador (testes, renderização no servidor) não há matchMedia: fica no claro.
const prefersDark = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches;

// O tema vai para o <html data-theme="...">, que é o que os arquivos de styles/themes/ leem.
// Enquanto a pessoa não escolhe, o site acompanha o sistema, inclusive se ele mudar com a página aberta.
export const useTheme = () => {
  const [theme, setThemeState] = useState<ThemeId>(() => initialTheme(readStoredTheme(browserStorage()), prefersDark()));
  const [chosen, setChosen] = useState(() => isTheme(readStoredTheme(browserStorage())));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (chosen || typeof window.matchMedia !== 'function') return undefined;
    const media = window.matchMedia(DARK_QUERY);
    const follow = (event: MediaQueryListEvent) => setThemeState(systemTheme(event.matches));
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, [chosen]);

  const setTheme = (next: ThemeId) => {
    setThemeState(next);
    setChosen(true);
    storeTheme(next, browserStorage());
  };

  return { theme, setTheme };
};
