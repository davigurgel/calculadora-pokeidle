import { useTranslation } from 'react-i18next';
import type { XpError, XpPlan } from '../../../../utils/types';
import { ATRASADOS_CUT_LEVEL, formatDuration } from '../../../../utils/xp';
import styles from './XpResult.module.css';

type XpResultProps = {
  plan: XpPlan | XpError;
  targetLevel: number;
  atrasadosTarget: number;
};

const XpResult = ({ plan, targetLevel, atrasadosTarget }: XpResultProps) => {
  const { t } = useTranslation();
  if (!plan.ok) {
    return <p className={styles.hint}>{t(`xp.errors.${plan.reason}`, { level: plan.level, xp: plan.xp })}</p>;
  }
  const usefulWhatIf = plan.whatIf.filter((item) => item.savedHours > 0);
  return (
    <>
      <section className={styles.summary}>
        <p className={styles.label}>{t('xp.result.until', { level: targetLevel })}</p>
        <h2 className={styles.time}>{formatDuration(plan.hours, t)}</h2>
        <p className={styles.detail}>{t('xp.result.missing', { count: plan.levels, xp: plan.xpNeeded })}</p>
        <p className={styles.detail}>
          {t('xp.result.nextLevel', {
            level: plan.nextLevel,
            xp: plan.xpToNextLevel,
            time: formatDuration(plan.hoursToNextLevel, t),
          })}
        </p>
        {plan.atrasadosActive && (
          <p className={styles.detail}>
            {t('xp.result.atrasados', { cut: ATRASADOS_CUT_LEVEL, target: atrasadosTarget })}
          </p>
        )}
      </section>

      {usefulWhatIf.length > 0 && (
        <section>
          <h2 className={styles.heading}>{t('xp.result.whatIfHeading')}</h2>
          <p className={styles.caption}>{t('xp.result.whatIfCaption')}</p>
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('xp.result.bonus')}</th><th>{t('xp.result.timeWith')}</th><th>{t('xp.result.saves')}</th>
                </tr>
              </thead>
              <tbody>
                {usefulWhatIf.map((item) => (
                  <tr key={item.bonus.id}>
                    <td>{t(`xp.bonuses.${item.bonus.id}`)}</td>
                    <td>{formatDuration(item.hours, t)}</td>
                    <td className={styles.gain}>{formatDuration(item.savedHours, t)}</td>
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
