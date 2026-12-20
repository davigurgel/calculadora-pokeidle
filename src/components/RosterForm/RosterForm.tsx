import { useState } from 'react';
import type { FormEvent } from 'react';
import styles from './RosterForm.module.css';

type RosterFormProps = {
  onAdd: (text: string, tag: string) => string | null;
};

type FormMessage = {
  ok: boolean;
  text: string;
};

const RosterForm = ({ onAdd }: RosterFormProps) => {
  const [text, setText] = useState('');
  const [tag, setTag] = useState('');
  const [message, setMessage] = useState<FormMessage | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = onAdd(text, tag);
    if (error) {
      setMessage({ ok: false, text: error });
      return;
    }
    setText('');
    setTag('');
    setMessage({ ok: true, text: 'Pokemon adicionado à lista.' });
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <textarea
        className={styles.text} rows={5} spellCheck={false} aria-label="Ficha do pokemon"
        placeholder="Cole aqui a ficha do pokemon (botão Copiar p/ ChatGPT)"
        value={text} onChange={(event) => setText(event.target.value)}
      />
      <div className={styles.row}>
        <input
          className={styles.tag} type="text" maxLength={24} aria-label="Identificação"
          placeholder="Identificação (opcional)"
          value={tag} onChange={(event) => setTag(event.target.value)}
        />
        <button type="submit" className={styles.add} disabled={!text.trim()}>Adicionar à lista</button>
      </div>
      {message && (
        <p role="status" className={message.ok ? styles.ok : styles.error}>{message.text}</p>
      )}
    </form>
  );
};

export default RosterForm;
