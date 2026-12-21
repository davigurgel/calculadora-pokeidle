import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { XpFormValues } from '../../utils/types';
import { computeXpPlan, emptyXpForm, parseXpForm } from '../../utils/xp';
import XpForm from './components/XpForm/XpForm';
import XpNotes from './components/XpNotes/XpNotes';
import XpResult from './components/XpResult/XpResult';
import styles from './XpPage.module.css';

const XpPage = () => {
  const { t } = useTranslation();
  const [values, setValues] = useState<XpFormValues>(emptyXpForm);
  const input = useMemo(() => parseXpForm(values), [values]);
  const plan = useMemo(() => computeXpPlan(input), [input]);
  const baseRate = plan.ok ? { xpPerHour: plan.baseXpPerHour, multiplier: plan.activeMultiplier } : null;
  const updateValues = (patch: Partial<XpFormValues>) => setValues((current) => ({ ...current, ...patch }));

  return (
    <>
      <p className={styles.intro}>{t('xp.intro')}</p>
      <XpForm values={values} baseRate={baseRate} onChange={updateValues} />
      <XpResult plan={plan} targetLevel={input.targetLevel} atrasadosTarget={input.atrasadosTarget} />
      <XpNotes />
    </>
  );
};

export default XpPage;
