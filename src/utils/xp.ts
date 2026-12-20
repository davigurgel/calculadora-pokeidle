import type { TFunction } from 'i18next';
import type { BonusId, WhatIf, XpBonus, XpError, XpErrorReason, XpFormValues, XpInput, XpPlan, XpTarget } from './types';

// ---------- Constantes de XP (wiki: Níveis e XP, Boost dos Atrasados) ----------

export const XP_TARGETS: XpTarget[] = ['treinador', 'pokemon'];

export const ATRASADOS_HIGH = 500; // até o nível 3.000
export const ATRASADOS_LOW = 10; // do nível 3.000 até o alvo
export const ATRASADOS_CUT_LEVEL = 3000;
export const ATRASADOS_DEFAULT_TARGET = 4613; // alvo do dia em que a wiki foi escrita; muda todo dia

// Eles se multiplicam, não se somam: VIP + XP Boost dá 2,25×. O nome de cada um fica em xp.bonuses.<id>.
export const XP_BONUSES: XpBonus[] = [
  { id: 'xpBoost', multiplier: 1.5, appliesTo: ['treinador'] },
  { id: 'xpBoostPokemon', multiplier: 1.5, appliesTo: ['pokemon'] },
  { id: 'vip', multiplier: 1.5, appliesTo: ['treinador', 'pokemon'] },
  { id: 'guild', multiplier: 1.1, appliesTo: ['treinador', 'pokemon'] },
  { id: 'twitch', multiplier: 1.15, appliesTo: ['treinador', 'pokemon'] },
  { id: 'kick', multiplier: 1.15, appliesTo: ['treinador', 'pokemon'] },
  { id: 'sacrificio', multiplier: 1.2, appliesTo: ['treinador', 'pokemon'] },
  // O multiplicador real depende do nível (×500 até 3.000, ×10 depois); é tratado à parte.
  { id: 'atrasados', multiplier: ATRASADOS_HIGH, appliesTo: ['treinador'] },
];

export const bonusesFor = (target: XpTarget): XpBonus[] =>
  XP_BONUSES.filter((bonus) => bonus.appliesTo.includes(target));

export const emptyXpForm = (): XpFormValues => ({
  target: 'treinador',
  currentLevel: '',
  xpInLevel: '',
  targetLevel: '',
  xpPerHour: '',
  atrasadosTarget: String(ATRASADOS_DEFAULT_TARGET),
  activeBonuses: [],
});

// ---------- Curva ----------

// xpTotal(L) = arred( 50/3 × (L³ − 6L² + 17L − 12) ): XP acumulado para chegar ao nível L.
export const xpTotal = (level: number): number =>
  Math.round((50 / 3) * (level ** 3 - 6 * level ** 2 + 17 * level - 12));

// XP que o nível L pede, saindo do L − 1 ("Só deste nível" na wiki).
export const xpOfLevel = (level: number): number => xpTotal(level) - xpTotal(level - 1);

// ---------- Tempo ----------

const overlap = (start: number, end: number, from: number, to: number): number =>
  Math.max(0, Math.min(end, to) - Math.max(start, from));

// Multiplicador do Boost dos Atrasados para um XP total do treinador.
export const atrasadosMultiplierAt = (xp: number, targetLevel: number): number => {
  const targetXp = xpTotal(targetLevel);
  if (xp >= targetXp) return 1;
  return xp < Math.min(xpTotal(ATRASADOS_CUT_LEVEL), targetXp) ? ATRASADOS_HIGH : ATRASADOS_LOW;
};

// Horas para ir de startXp a endXp. `rate` é o XP/hora sem o Boost dos Atrasados;
// com `atrasadosTarget`, cada trecho da curva ganha o multiplicador dele.
export const hoursToGain = (startXp: number, endXp: number, rate: number, atrasadosTarget: number | null): number => {
  if (atrasadosTarget === null) return (endXp - startXp) / rate;
  const targetXp = xpTotal(atrasadosTarget);
  const cutXp = Math.min(xpTotal(ATRASADOS_CUT_LEVEL), targetXp);
  return (
    overlap(startXp, endXp, -Infinity, cutXp) / (rate * ATRASADOS_HIGH)
    + overlap(startXp, endXp, cutXp, targetXp) / (rate * ATRASADOS_LOW)
    + overlap(startXp, endXp, targetXp, Infinity) / rate
  );
};

// ---------- Formulário ----------

export const parseInteger = (text: string): number => {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
};

export const parseXpForm = (values: XpFormValues): XpInput => ({
  target: values.target,
  currentLevel: parseInteger(values.currentLevel),
  xpInLevel: parseInteger(values.xpInLevel),
  targetLevel: parseInteger(values.targetLevel),
  xpPerHour: parseInteger(values.xpPerHour),
  atrasadosTarget: parseInteger(values.atrasadosTarget),
  activeBonuses: values.activeBonuses.filter((id) => bonusesFor(values.target).some((bonus) => bonus.id === id)),
});

const fail = (reason: XpErrorReason, details: Pick<XpError, 'level' | 'xp'> = {}): XpError => ({ ok: false, reason, ...details });

export const computeXpPlan = (input: XpInput): XpPlan | XpError => {
  const { target, currentLevel, xpInLevel, targetLevel, xpPerHour, atrasadosTarget, activeBonuses } = input;
  if (currentLevel < 1) return fail('currentLevel');
  if (targetLevel <= currentLevel) return fail('targetLevel');
  const xpOfCurrent = xpOfLevel(currentLevel + 1);
  if (xpInLevel >= xpOfCurrent) return fail('xpInLevel', { level: currentLevel + 1, xp: xpOfCurrent });
  if (xpPerHour <= 0) return fail('xpPerHour');

  const atrasadosOn = target === 'treinador' && activeBonuses.includes('atrasados');
  if (atrasadosOn && atrasadosTarget <= 0) return fail('atrasadosTarget');

  const startXp = xpTotal(currentLevel) + xpInLevel;
  const endXp = xpTotal(targetLevel);
  const nextLevelXp = xpTotal(currentLevel + 1);
  const atrasadosLimit = atrasadosOn ? atrasadosTarget : null;
  // O XP/hora informado já vem com os bônus ligados; o Atrasados muda com o nível, então tiro ele da taxa.
  const rate = atrasadosOn ? xpPerHour / atrasadosMultiplierAt(startXp, atrasadosTarget) : xpPerHour;
  const hours = hoursToGain(startXp, endXp, rate, atrasadosLimit);

  const whatIf: WhatIf[] = bonusesFor(target)
    .filter((bonus) => !activeBonuses.includes(bonus.id))
    .map((bonus) => {
      const withBonus = bonus.id === 'atrasados'
        ? hoursToGain(startXp, endXp, rate, atrasadosTarget > 0 ? atrasadosTarget : ATRASADOS_DEFAULT_TARGET)
        : hoursToGain(startXp, endXp, rate * bonus.multiplier, atrasadosLimit);
      return { bonus, hours: withBonus, savedHours: hours - withBonus };
    })
    .sort((first, other) => other.savedHours - first.savedHours);

  return {
    ok: true,
    xpNeeded: endXp - startXp,
    levels: targetLevel - currentLevel,
    hours,
    nextLevel: currentLevel + 1,
    xpToNextLevel: nextLevelXp - startXp,
    hoursToNextLevel: hoursToGain(startXp, nextLevelXp, rate, atrasadosLimit),
    atrasadosActive: atrasadosOn,
    whatIf,
  };
};

// ---------- Formatação de tempo ----------

export const formatDuration = (hours: number, translate: TFunction): string => {
  const minutes = Math.round(hours * 60);
  if (minutes < 1) return translate('xp.duration.lessThanMinute');
  if (minutes < 60) return translate('xp.duration.minutes', { minutes });
  const totalHours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  if (totalHours < 24) {
    return restMinutes
      ? translate('xp.duration.hoursMinutes', { hours: totalHours, minutes: restMinutes })
      : translate('xp.duration.hours', { hours: totalHours });
  }
  const days = Math.floor(totalHours / 24);
  const restHours = totalHours % 24;
  const dayText = translate('xp.duration.days', { count: days, days });
  return restHours ? translate('xp.duration.daysHours', { days: dayText, hours: restHours }) : dayText;
};
