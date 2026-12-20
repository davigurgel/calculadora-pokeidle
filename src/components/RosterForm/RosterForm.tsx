import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './RosterForm.module.css';

type RosterFormProps = {
  onAdd: (text: string, tag: string) => string | null;
  onCancel: () => void;
};

const RosterForm = ({ onAdd, onCancel }: RosterFormProps) => {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [tag, setTag] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Deu certo: quem abriu a janela fecha. Deu errado: a mensagem aparece e o texto fica.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(onAdd(text, tag));
  };

  return (
    <form onSubmit={submit}>
      <label className={styles.field}>{t('team.form.ficha')}
        <textarea
          className={styles.text} rows={10} spellCheck={false} data-autofocus
          placeholder={t('common.pastePlaceholder')}
          value={text} onChange={(event) => setText(event.target.value)}
        />
      </label>
      <label className={styles.field}>{t('team.form.tag')}
        <input
          className={styles.tag} type="text" maxLength={24}
          placeholder={t('team.form.tagPlaceholder')}
          value={tag} onChange={(event) => setTag(event.target.value)}
        />
      </label>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button type="button" className={styles.cancel} onClick={onCancel}>{t('common.cancel')}</button>
        <button type="submit" className={styles.add} disabled={!text.trim()}>{t('team.form.submit')}</button>
      </div>
    </form>
  );
};

export default RosterForm;
