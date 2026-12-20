import { useTranslation } from 'react-i18next';
import { toSupportedLanguage } from '../utils/language';
import type { Language } from '../utils/language';

// Idioma ativo, para formatar números na tela; o componente se refaz quando ele muda.
export const useLocale = (): Language => {
  const { i18n } = useTranslation();
  return toSupportedLanguage(i18n.resolvedLanguage ?? i18n.language);
};
