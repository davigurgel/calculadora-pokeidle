import { useState } from 'react';
import type { FormEvent } from 'react';
import styles from './RosterForm.module.css';

type RosterFormProps = {
  onAdd: (text: string, tag: string) => string | null;
  onCancel: () => void;
};

const RosterForm = ({ onAdd, onCancel }: RosterFormProps) => {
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
      <label className={styles.field}>Ficha do pokemon
        <textarea
          className={styles.text} rows={10} spellCheck={false} data-autofocus
          placeholder="Cole aqui a ficha do pokemon (botão Copiar p/ ChatGPT do jogo)"
          value={text} onChange={(event) => setText(event.target.value)}
        />
      </label>
      <label className={styles.field}>Identificação (opcional)
        <input
          className={styles.tag} type="text" maxLength={24}
          placeholder="Ex.: P3, time da guerra"
          value={tag} onChange={(event) => setTag(event.target.value)}
        />
      </label>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button type="button" className={styles.cancel} onClick={onCancel}>Cancelar</button>
        <button type="submit" className={styles.add} disabled={!text.trim()}>Adicionar à lista</button>
      </div>
    </form>
  );
};

export default RosterForm;
