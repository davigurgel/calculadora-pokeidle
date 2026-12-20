import i18n from './i18n/i18n';

// Os testes conferem os textos em português, qualquer que seja o idioma da máquina.
await i18n.changeLanguage('pt-BR');
