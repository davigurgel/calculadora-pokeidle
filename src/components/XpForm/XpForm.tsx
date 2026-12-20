import type { BonusId, XpFormValues, XpTarget } from '../../utils/types';
import { XP_TARGETS, bonusesFor } from '../../utils/xp';
import styles from './XpForm.module.css';

type XpFormProps = {
  values: XpFormValues;
  onChange: (patch: Partial<XpFormValues>) => void;
};

type NumberFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
};

// Campo de texto numérico: aceita "1.234.567" colado do jogo.
const NumberField = ({ label, value, placeholder, onChange }: NumberFieldProps) => (
  <label className={styles.field}>{label}
    <input
      className={styles.input} type="text" inputMode="numeric" placeholder={placeholder}
      value={value} onChange={(event) => onChange(event.target.value)}
    />
  </label>
);

const XpForm = ({ values, onChange }: XpFormProps) => {
  const bonuses = bonusesFor(values.target);
  const toggleBonus = (id: BonusId, checked: boolean) => onChange({
    activeBonuses: checked
      ? [...values.activeBonuses, id]
      : values.activeBonuses.filter((activeId) => activeId !== id),
  });
  const atrasadosOn = values.target === 'treinador' && values.activeBonuses.includes('atrasados');

  return (
    <div className={styles.form}>
      <div className={styles.row}>
        <label className={styles.field}>Quem vai subir
          <select
            className={styles.input} value={values.target}
            onChange={(event) => onChange({ target: event.target.value as XpTarget })}
          >
            {XP_TARGETS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <NumberField
          label="Nível atual" placeholder="ex.: 397"
          value={values.currentLevel} onChange={(currentLevel) => onChange({ currentLevel })}
        />
        <NumberField
          label="XP já feito neste nível" placeholder="0"
          value={values.xpInLevel} onChange={(xpInLevel) => onChange({ xpInLevel })}
        />
        <NumberField
          label="Nível desejado" placeholder="ex.: 500"
          value={values.targetLevel} onChange={(targetLevel) => onChange({ targetLevel })}
        />
        <NumberField
          label="XP por hora" placeholder="do painel Sessão"
          value={values.xpPerHour} onChange={(xpPerHour) => onChange({ xpPerHour })}
        />
      </div>

      <fieldset className={styles.bonuses}>
        <legend className={styles.legend}>Bônus ligados agora (já estão no seu XP por hora)</legend>
        {bonuses.map((bonus) => (
          <label key={bonus.id} className={styles.check}>
            <input
              type="checkbox" checked={values.activeBonuses.includes(bonus.id)}
              onChange={(event) => toggleBonus(bonus.id, event.target.checked)}
            />
            {bonus.label}
          </label>
        ))}
      </fieldset>

      {values.target === 'treinador' && (
        <div className={styles.row}>
          <NumberField
            label={atrasadosOn ? 'Alvo do Boost dos Atrasados' : 'Alvo do Boost dos Atrasados (para simular)'}
            placeholder="nível do 1.000º do ranking"
            value={values.atrasadosTarget} onChange={(atrasadosTarget) => onChange({ atrasadosTarget })}
          />
        </div>
      )}
    </div>
  );
};

export default XpForm;
