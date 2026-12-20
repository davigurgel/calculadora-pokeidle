import { useEffect, useState } from 'react';
import { MAX_BAND_SIZE, clampBandSize } from '../../utils/team';
import { parseInteger } from '../../utils/xp';
import styles from './BandSizeField.module.css';

type BandSizeFieldProps = {
  bandSize: number;
  onChange: (bandSize: number) => void;
};

const BandSizeField = ({ bandSize, onChange }: BandSizeFieldProps) => {
  // Rascunho para o campo poder ficar vazio enquanto a pessoa digita.
  const [draft, setDraft] = useState(String(bandSize));
  useEffect(() => setDraft(String(bandSize)), [bandSize]);

  const change = (text: string) => {
    setDraft(text);
    const value = parseInteger(text);
    if (value > 0) onChange(clampBandSize(value));
  };

  return (
    <label className={styles.field}>Selvagens por bando (para o AoE)
      <input
        className={styles.input} type="number" inputMode="numeric" min={1} max={MAX_BAND_SIZE} value={draft}
        onChange={(event) => change(event.target.value)}
        onBlur={() => setDraft(String(bandSize))}
      />
      <span className={styles.hint}>
        A wiki não diz quantos vêm por bando. Ajuste pelo que você vê no jogo.
      </span>
    </label>
  );
};

export default BandSizeField;
