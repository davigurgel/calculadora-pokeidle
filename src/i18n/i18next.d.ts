import 'i18next';
import type ptBR from './locales/pt_BR.json';

// Os textos em português definem as chaves: chave que não existe vira erro no typecheck.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: {
      translation: typeof ptBR;
    };
  }
}
