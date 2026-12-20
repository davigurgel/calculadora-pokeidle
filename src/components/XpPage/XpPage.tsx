import { useMemo, useState } from 'react';
import type { XpFormValues } from '../../utils/types';
import { computeXpPlan, emptyXpForm, parseXpForm } from '../../utils/xp';
import XpForm from '../XpForm/XpForm';
import XpNotes from '../XpNotes/XpNotes';
import XpResult from '../XpResult/XpResult';
import styles from './XpPage.module.css';

const XpPage = () => {
  const [values, setValues] = useState<XpFormValues>(emptyXpForm);
  const input = useMemo(() => parseXpForm(values), [values]);
  const plan = useMemo(() => computeXpPlan(input), [input]);
  const updateValues = (patch: Partial<XpFormValues>) => setValues((current) => ({ ...current, ...patch }));

  return (
    <>
      <p className={styles.intro}>
        Veja quanto XP falta até um nível e quanto tempo leva no seu ritmo de agora. Use o XP por hora do painel
        Sessão do jogo.
      </p>
      <XpForm values={values} onChange={updateValues} />
      <XpResult plan={plan} targetLevel={input.targetLevel} atrasadosTarget={input.atrasadosTarget} />
      <XpNotes />
    </>
  );
};

export default XpPage;
