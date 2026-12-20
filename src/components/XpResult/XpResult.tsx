import type { XpError, XpPlan } from '../../utils/types';
import { formatNumber } from '../../utils/utils';
import { ATRASADOS_CUT_LEVEL, formatDuration } from '../../utils/xp';
import styles from './XpResult.module.css';

type XpResultProps = {
  plan: XpPlan | XpError;
  targetLevel: number;
  atrasadosTarget: number;
};

const XpResult = ({ plan, targetLevel, atrasadosTarget }: XpResultProps) => {
  if (!plan.ok) return <p className={styles.hint}>{plan.message}</p>;
  const usefulWhatIf = plan.whatIf.filter((item) => item.savedHours > 0);
  return (
    <>
      <section className={styles.summary}>
        <p className={styles.label}>Até o Nv {formatNumber(targetLevel)}</p>
        <h2 className={styles.time}>{formatDuration(plan.hours)}</h2>
        <p className={styles.detail}>
          Faltam {formatNumber(plan.xpNeeded)} de XP ({formatNumber(plan.levels)} {plan.levels === 1 ? 'nível' : 'níveis'}),
          no seu XP por hora de agora.
        </p>
        <p className={styles.detail}>
          Próximo nível (Nv {formatNumber(plan.nextLevel)}): faltam {formatNumber(plan.xpToNextLevel)} de XP, cerca
          de {formatDuration(plan.hoursToNextLevel)}.
        </p>
        {plan.atrasadosActive && (
          <p className={styles.detail}>
            Com o Boost dos Atrasados: ×500 até o Nv {formatNumber(ATRASADOS_CUT_LEVEL)}, ×10 até o
            Nv {formatNumber(atrasadosTarget)} e, depois dele, sem o boost.
          </p>
        )}
      </section>

      {usefulWhatIf.length > 0 && (
        <section>
          <h2 className={styles.heading}>E se eu ligar mais um bônus?</h2>
          <p className={styles.caption}>Cada linha soma só aquele bônus aos que você já tem ligados.</p>
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Bônus</th><th>Tempo com ele</th><th>Economiza</th>
                </tr>
              </thead>
              <tbody>
                {usefulWhatIf.map((item) => (
                  <tr key={item.bonus.id}>
                    <td>{item.bonus.label}</td>
                    <td>{formatDuration(item.hours)}</td>
                    <td className={styles.gain}>{formatDuration(item.savedHours)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
};

export default XpResult;
