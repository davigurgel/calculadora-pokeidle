import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import { shareLink, shareSite } from '../../utils/share';
import type { ShareResult, ShareTools } from '../../utils/share';
import ShareIcon from '../../components/ShareIcon/ShareIcon';
import styles from './ShareButton.module.css';

const FEEDBACK_MS = 2500;

// No celular abre a janela de compartilhar do sistema; no computador, copia o link,
// porque lá a janela do sistema costuma ser mais trabalhosa do que colar o link.
// O link é o da home no idioma aberto, não o da aba.
const browserTools = (): ShareTools => {
  const touch = window.matchMedia('(pointer: coarse)').matches;
  return {
    share: touch && navigator.share ? (content) => navigator.share(content) : undefined,
    copy: navigator.clipboard ? (text) => navigator.clipboard.writeText(text) : undefined,
  };
};

const ShareButton = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  const [result, setResult] = useState<ShareResult | null>(null);

  useEffect(() => {
    if (result === null) return undefined;
    const timer = window.setTimeout(() => setResult(null), FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [result]);

  const share = async () => {
    const content = { title: t('app.title'), text: t('share.text'), url: shareLink(window.location.origin, locale) };
    setResult(await shareSite(content, browserTools()));
  };

  const label = result === 'copied' ? t('share.copied') : result === 'failed' ? t('share.failed') : t('share.label');
  const classes = result === 'copied' ? `${styles.button} ${styles.copied}` : styles.button;

  return (
    <button type="button" className={classes} title={t('share.title')} onClick={share}>
      <ShareIcon />
      <span aria-live="polite">{label}</span>
    </button>
  );
};

export default ShareButton;
