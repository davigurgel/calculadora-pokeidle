import { useTranslation } from 'react-i18next';
import type { BonusId, ProgressUnit, XpFormValues, XpTarget } from '../../../../utils/types';
import { XP_TARGETS, bonusesFor } from '../../../../utils/xp';
import styles from './XpForm.module.css';

// O que o XP por hora informado vira sem os bônus marcados; null quando ainda não dá para calcular.
export type BaseRate = {
  xpPerHour: number;
  multiplier: number;
};

type XpFormProps = {
  values: XpFormValues;
  baseRate: BaseRate | null;
  onChange: (patch: Partial<XpFormValues>) => void;
};

const PROGRESS_UNITS: ProgressUnit[] = ['percent', 'xp'];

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

const XpForm = ({ values, baseRate, onChange }: XpFormProps) => {
  const { t, i18n } = useTranslation();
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
        <label className={styles.field}>{t('xp.who')}
          <select
            className={styles.input} value={values.target}
            onChange={(event) => onChange({ target: event.target.value as XpTarget })}
          >
            {XP_TARGETS.map((target) => <option key={target} value={target}>{t(`xp.targets.${target}`)}</option>)}
          </select>
        </label>
        <NumberField
          label={t('xp.currentLevel')} placeholder={t('xp.currentLevelPlaceholder')}
          value={values.currentLevel} onChange={(currentLevel) => onChange({ currentLevel })}
        />
        <label className={styles.field}>{t('xp.levelProgress')}
          <span className={styles.progress}>
            <input
              className={styles.progressInput} type="text" inputMode="decimal"
              placeholder={t(`xp.levelProgressPlaceholder.${values.progressUnit}`)}
              value={values.levelProgress} onChange={(event) => onChange({ levelProgress: event.target.value })}
            />
            <select
              className={styles.unit} value={values.progressUnit} aria-label={t('xp.progressUnit')}
              onChange={(event) => onChange({ progressUnit: event.target.value as ProgressUnit, levelProgress: '' })}
            >
              {PROGRESS_UNITS.map((unit) => <option key={unit} value={unit}>{t(`xp.progressUnits.${unit}`)}</option>)}
            </select>
          </span>
        </label>
        <NumberField
          label={t('xp.targetLevel')} placeholder={t('xp.targetLevelPlaceholder')}
          value={values.targetLevel} onChange={(targetLevel) => onChange({ targetLevel })}
        />
        <NumberField
          label={t('xp.xpPerHour')} placeholder={t('xp.xpPerHourPlaceholder')}
          value={values.xpPerHour} onChange={(xpPerHour) => onChange({ xpPerHour })}
        />
      </div>

      <fieldset className={styles.bonuses}>
        <legend className={styles.legend}>{t('xp.activeBonuses')}</legend>
        {bonuses.map((bonus) => (
          <label key={bonus.id} className={styles.check}>
            <input
              type="checkbox" checked={values.activeBonuses.includes(bonus.id)}
              onChange={(event) => toggleBonus(bonus.id, event.target.checked)}
            />
            {t(`xp.bonuses.${bonus.id}`)}
          </label>
        ))}
      </fieldset>

      {baseRate && values.activeBonuses.length > 0 && (
        <p className={styles.baseRate}>
          {t('xp.baseRate', {
            xp: Math.round(baseRate.xpPerHour),
            multiplier: baseRate.multiplier.toLocaleString(i18n.language, { maximumFractionDigits: 2 }),
          })}
        </p>
      )}

      {values.target === 'treinador' && (
        <div className={styles.row}>
          <NumberField
            label={atrasadosOn ? t('xp.atrasadosTarget') : t('xp.atrasadosTargetSimulate')}
            placeholder={t('xp.atrasadosTargetPlaceholder')}
            value={values.atrasadosTarget} onChange={(atrasadosTarget) => onChange({ atrasadosTarget })}
          />
        </div>
      )}
    </div>
  );
};

export default XpForm;
