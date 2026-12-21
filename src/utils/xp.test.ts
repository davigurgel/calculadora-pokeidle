import { describe, expect, it } from 'vitest';
import i18n from '../i18n/i18n';
import type { XpInput } from './types';
import {
  ATRASADOS_CUT_LEVEL, atrasadosMultiplierAt, bonusesFor, computeXpPlan, emptyXpForm, formatDuration,
  hoursToGain, parseDecimal, parseInteger, parseXpForm, xpInLevelFrom, xpOfLevel, xpTotal,
} from './xp';

const input = (overrides: Partial<XpInput> = {}): XpInput => ({
  target: 'treinador',
  currentLevel: 100,
  levelProgress: 0,
  progressUnit: 'xp',
  targetLevel: 200,
  xpPerHour: 1_000_000,
  atrasadosTarget: 4613,
  activeBonuses: [],
  ...overrides,
});

describe('curva de XP', () => {
  it('começa do zero no nível 1', () => expect(xpTotal(1)).toBe(0));

  it('reproduz a tabela da wiki (XP total)', () => {
    const table: [number, number][] = [
      [10, 9_300], [25, 204_800], [50, 1_847_300], [100, 15_694_800], [200, 129_389_800],
      [300, 441_084_800], [500, 2_058_474_800], [1000, 16_566_949_800], [5000, 2_080_834_749_800],
      [10000, 16_656_669_499_800], [25000, 260_354_173_749_800], [50000, 2_083_083_347_499_800],
    ];
    table.forEach(([level, total]) => expect(xpTotal(level)).toBe(total));
  });

  it('reproduz a tabela da wiki (só deste nível)', () => {
    const table: [number, number][] = [
      [10, 2_900], [25, 25_400], [50, 112_900], [100, 475_400], [1000, 49_750_400], [10000, 4_997_500_400],
    ];
    table.forEach(([level, xp]) => expect(xpOfLevel(level)).toBe(xp));
  });

  it('cada nível custa mais que o anterior', () => {
    expect(xpOfLevel(501)).toBeGreaterThan(xpOfLevel(500));
  });
});

describe('Boost dos Atrasados', () => {
  it('é ×500 até o 3.000, ×10 até o alvo e ×1 depois', () => {
    expect(atrasadosMultiplierAt(xpTotal(2999), 4613)).toBe(500);
    expect(atrasadosMultiplierAt(xpTotal(ATRASADOS_CUT_LEVEL), 4613)).toBe(10);
    expect(atrasadosMultiplierAt(xpTotal(4613), 4613)).toBe(1);
  });

  it('com alvo abaixo do 3.000, é ×500 até o alvo', () => {
    expect(atrasadosMultiplierAt(xpTotal(1999), 2000)).toBe(500);
    expect(atrasadosMultiplierAt(xpTotal(2000), 2000)).toBe(1);
  });

  it('divide o caminho nos trechos da curva', () => {
    const start = xpTotal(2900);
    const end = xpTotal(5000);
    const expected = (xpTotal(3000) - start) / 500 + (xpTotal(4613) - xpTotal(3000)) / 10 + (end - xpTotal(4613));
    expect(hoursToGain(start, end, 1, 4613)).toBeCloseTo(expected);
  });

  it('sem o boost é só XP ÷ taxa', () => expect(hoursToGain(0, 1000, 100, null)).toBe(10));
});

describe('formulário', () => {
  it('parseInteger aceita separador de milhar', () => {
    expect(parseInteger('1.234.567')).toBe(1234567);
    expect(parseInteger('')).toBe(0);
  });

  it('parseDecimal aceita vírgula, ponto e o sinal de %', () => {
    expect(parseDecimal('37,5')).toBe(37.5);
    expect(parseDecimal('37.5%')).toBe(37.5);
    expect(parseDecimal('')).toBe(0);
  });

  it('converte a porcentagem do nível em XP', () => {
    expect(xpInLevelFrom(100, 25, 'percent')).toBe(Math.round(xpOfLevel(101) / 4));
    expect(xpInLevelFrom(100, 1234, 'xp')).toBe(1234);
  });

  it('lê o progresso conforme a unidade', () => {
    expect(parseXpForm({ ...emptyXpForm(), levelProgress: '12,5%' }).levelProgress).toBe(12.5);
    expect(parseXpForm({ ...emptyXpForm(), progressUnit: 'xp', levelProgress: '1.234' }).levelProgress).toBe(1234);
  });

  it('bônus do treinador e do pokemon são diferentes', () => {
    const trainer = bonusesFor('treinador').map((bonus) => bonus.id);
    const pokemon = bonusesFor('pokemon').map((bonus) => bonus.id);
    expect(trainer).toContain('xpBoost');
    expect(trainer).toContain('atrasados');
    expect(pokemon).toContain('xpBoostPokemon');
    expect(pokemon).not.toContain('xpBoost');
    expect(pokemon).not.toContain('atrasados');
  });

  it('descarta bônus que não valem para quem está subindo', () => {
    const values = { ...emptyXpForm(), target: 'pokemon' as const, activeBonuses: ['xpBoost' as const, 'vip' as const] };
    expect(parseXpForm(values).activeBonuses).toEqual(['vip']);
  });
});

describe('computeXpPlan', () => {
  it('valida as entradas', () => {
    expect(computeXpPlan(input({ currentLevel: 0 }))).toEqual({ ok: false, reason: 'currentLevel' });
    expect(computeXpPlan(input({ targetLevel: 100 }))).toEqual({ ok: false, reason: 'targetLevel' });
    expect(computeXpPlan(input({ xpPerHour: 0 }))).toEqual({ ok: false, reason: 'xpPerHour' });
    expect(computeXpPlan(input({ levelProgress: xpOfLevel(101) })))
      .toEqual({ ok: false, reason: 'xpInLevel', level: 101, xp: xpOfLevel(101) });
    expect(computeXpPlan(input({ levelProgress: 100, progressUnit: 'percent' })))
      .toEqual({ ok: false, reason: 'levelPercent' });
  });

  it('aceita o progresso do nível em porcentagem', () => {
    const byPercent = computeXpPlan(input({ levelProgress: 50, progressUnit: 'percent' }));
    if (!byPercent.ok) throw new Error(byPercent.reason);
    expect(byPercent.xpToNextLevel).toBe(xpOfLevel(101) / 2);
  });

  it('mostra o XP por hora sem os bônus marcados', () => {
    const plan = computeXpPlan(input({ xpPerHour: 2_250_000, activeBonuses: ['vip', 'xpBoost'] }));
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.activeMultiplier).toBeCloseTo(2.25);
    expect(plan.baseXpPerHour).toBeCloseTo(1_000_000);
  });

  it('o Atrasados entra no XP por hora sem bônus pelo multiplicador do nível atual', () => {
    const plan = computeXpPlan(input({
      currentLevel: 3100, targetLevel: 3200, xpPerHour: 15_000_000, activeBonuses: ['atrasados', 'vip'],
    }));
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.activeMultiplier).toBeCloseTo(15);
    expect(plan.baseXpPerHour).toBeCloseTo(1_000_000);
  });

  it('calcula o XP que falta e o tempo', () => {
    const plan = computeXpPlan(input({ levelProgress: 75_400 }));
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.xpNeeded).toBe(129_389_800 - 15_694_800 - 75_400);
    expect(plan.levels).toBe(100);
    expect(plan.hours).toBeCloseTo(plan.xpNeeded / 1_000_000);
    expect(plan.nextLevel).toBe(101);
    expect(plan.xpToNextLevel).toBe(xpOfLevel(101) - 75_400);
  });

  it('mostra quanto cada bônus a mais economiza, do maior para o menor', () => {
    const plan = computeXpPlan(input({ activeBonuses: ['vip'] }));
    if (!plan.ok) throw new Error(plan.reason);
    const ids = plan.whatIf.map((item) => item.bonus.id);
    expect(ids).not.toContain('vip');
    expect(ids[0]).toBe('atrasados');
    const xpBoost = plan.whatIf.find((item) => item.bonus.id === 'xpBoost');
    expect(xpBoost?.hours).toBeCloseTo(plan.hours / 1.5);
  });

  it('tira o Atrasados do XP/hora informado antes de projetar', () => {
    // Nv 2.900 com o boost ligado: o XP/hora informado já é ×500.
    const plan = computeXpPlan(input({
      currentLevel: 2900, targetLevel: 3100, xpPerHour: 500_000_000, activeBonuses: ['atrasados'],
    }));
    if (!plan.ok) throw new Error(plan.reason);
    const baseRate = 1_000_000;
    const expected = (xpTotal(3000) - xpTotal(2900)) / (baseRate * 500) + (xpTotal(3100) - xpTotal(3000)) / (baseRate * 10);
    expect(plan.atrasadosActive).toBe(true);
    expect(plan.hours).toBeCloseTo(expected);
  });

  it('ignora o Atrasados no pokemon', () => {
    const plan = computeXpPlan(input({ target: 'pokemon', activeBonuses: ['atrasados'] }));
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.atrasadosActive).toBe(false);
  });
});

describe('formatDuration', () => {
  const portuguese = i18n.getFixedT('pt-BR');

  it('formata minutos, horas e dias', () => {
    expect(formatDuration(0.001, portuguese)).toBe('menos de 1 min');
    expect(formatDuration(0.5, portuguese)).toBe('30 min');
    expect(formatDuration(2, portuguese)).toBe('2 h');
    expect(formatDuration(2.25, portuguese)).toBe('2 h 15 min');
    expect(formatDuration(24, portuguese)).toBe('1 dia');
    expect(formatDuration(51, portuguese)).toBe('2 dias e 3 h');
    expect(formatDuration(24 * 1500, portuguese)).toBe('1.500 dias');
  });

  it('em inglês e espanhol, com plural e separador de cada idioma', () => {
    const english = i18n.getFixedT('en-US');
    const spanish = i18n.getFixedT('es-ES');
    expect(formatDuration(0.001, english)).toBe('less than 1 min');
    expect(formatDuration(24, english)).toBe('1 day');
    expect(formatDuration(51, english)).toBe('2 days and 3 h');
    expect(formatDuration(24 * 1500, english)).toBe('1,500 days');
    expect(formatDuration(24, spanish)).toBe('1 día');
    expect(formatDuration(51, spanish)).toBe('2 días y 3 h');
  });
});
