// ---------- Temas do site ----------

// Cada tema tem um arquivo em styles/themes/ com o seletor :root[data-theme="<id>"].
// "scheme" diz se ele é claro ou escuro: é o que o switch alterna e o que vem do sistema.
export const THEMES = [
  { id: 'light', scheme: 'light' },
  { id: 'dark', scheme: 'dark' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export type ColorScheme = 'light' | 'dark';

// O mesmo nome e as mesmas regras ficam no script do index.html, que aplica o tema antes da página aparecer.
export const THEME_STORAGE_KEY = 'calculadora-pokeidle:tema';
export const DARK_QUERY = '(prefers-color-scheme: dark)';

// O tema padrão de cada esquema: o que entra quando o sistema pede claro ou escuro.
export const SCHEME_THEMES: Record<ColorScheme, ThemeId> = {
  light: 'light',
  dark: 'dark',
};

export const isTheme = (value: unknown): value is ThemeId =>
  THEMES.some((theme) => theme.id === value);

export const schemeOf = (theme: ThemeId): ColorScheme =>
  THEMES.find((item) => item.id === theme)?.scheme ?? 'light';

export const systemTheme = (prefersDark: boolean): ThemeId => SCHEME_THEMES[prefersDark ? 'dark' : 'light'];

// A escolha salva vale mais que o sistema; sem escolha (ou com um tema que não existe mais), segue o sistema.
export const initialTheme = (stored: string | null, prefersDark: boolean): ThemeId =>
  isTheme(stored) ? stored : systemTheme(prefersDark);

// O switch troca de esquema: de qualquer tema claro para o escuro padrão, e vice-versa.
export const toggleTheme = (theme: ThemeId): ThemeId =>
  SCHEME_THEMES[schemeOf(theme) === 'dark' ? 'light' : 'dark'];

// localStorage pode dar erro (modo privado, cookies bloqueados): aí o tema só não fica salvo.
export const readStoredTheme = (storage: Pick<Storage, 'getItem'> | null): string | null => {
  try {
    return storage?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
};

export const storeTheme = (theme: ThemeId, storage: Pick<Storage, 'setItem'> | null): boolean => {
  if (!storage) return false;
  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
};
