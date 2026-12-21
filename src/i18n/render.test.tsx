import { renderToString } from 'react-dom/server';
import { afterAll, describe, expect, it } from 'vitest';
import ComparePage from '../pages/Compare/ComparePage';
import Footer from '../layout/Footer/Footer';
import Header from '../layout/Header/Header';
import PokemonCard from '../pages/Compare/components/PokemonCard/PokemonCard';
import RosterList from '../pages/Team/components/RosterList/RosterList';
import TeamPage from '../pages/Team/TeamPage';
import TeamResult from '../pages/Team/components/TeamResult/TeamResult';
import Verdict from '../pages/Compare/components/Verdict/Verdict';
import XpPage from '../pages/Xp/XpPage';
import XpResult from '../pages/Xp/components/XpResult/XpResult';
import gengar from '../utils/fixtures/gengar.txt?raw';
import { LANGUAGES } from '../utils/language';
import type { Language } from '../utils/language';
import { buildTeamPlan, createRosterEntry } from '../utils/team';
import type { RosterEntry } from '../utils/types';
import { compare } from '../utils/utils';
import { computeXpPlan } from '../utils/xp';
import i18n from './i18n';

// Chave sem tradução aparece crua na tela ("team.list.heading"): nenhuma pode sobrar.
const RAW_KEY = /\b(app|share|language|theme|tabs|arenas|common|compare|xp|team|types|footer)\.[a-zA-Z]+(\.[a-zA-Z]+)*\b/;

const textOf = (html: string): string => html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

const entry = (text: string, overrides: Partial<RosterEntry> = {}): RosterEntry => {
  const result = createRosterEntry(text, '', [], () => `id-${text.length}-${Object.keys(overrides).length}`);
  if (!result.ok) throw new Error(result.reason);
  return { ...result.entry, ...overrides };
};

const roster = [
  entry(gengar),
  entry(gengar.replace('Nível: 1,273', 'Nível: 900'), { tag: 'alt', aoe: true }),
  entry(gengar.replace('Gengar (#94) — GHOST / POISON', 'Ancient Pupitar (#2010) — ROCK / DARK').replace('Shiny: sim', 'Shiny: não')),
];

const renderAll = (): string => {
  const { entries, bestIndex } = compare(
    [{ text: gengar, tag: '' }, { text: gengar.replace('Nível: 1,273', 'Nível: 1,000'), tag: 'alt' }],
    'pvp',
    'ficha',
    0,
  );
  const xpPlan = computeXpPlan({
    target: 'treinador', currentLevel: 100, levelProgress: 0, progressUnit: 'xp', targetLevel: 500, xpPerHour: 5_000_000,
    atrasadosTarget: 4613, activeBonuses: ['atrasados'],
  });
  const plans = (['pvp', 'hunt', 'showdown'] as const).map((arena) => ({
    arena,
    plan: buildTeamPlan(roster, { tank: 5, bruiser: 0, carry: 0 }, arena),
  }));
  return renderToString(
    <>
      <Header />
      <ComparePage />
      <PokemonCard index={0} card={{ text: gengar, tag: 'alt' }} onChange={() => {}} onRemove={() => {}} />
      <Verdict entries={entries} bestIndex={bestIndex} arena="pvp" />
      <XpPage />
      <XpResult plan={xpPlan} targetLevel={500} atrasadosTarget={4613} />
      <TeamPage />
      {plans.map(({ arena, plan }) => (
        <div key={arena}>
          <TeamResult plan={plan} arena={arena} bandSize={5} />
          <RosterList roster={roster} plan={plan} arena={arena} bandSize={5} onUpdate={() => {}} onRemove={() => {}} />
        </div>
      ))}
      <Footer />
    </>,
  );
};

const renderIn = async (language: Language): Promise<string> => {
  await i18n.changeLanguage(language);
  return textOf(renderAll());
};

describe('telas traduzidas', () => {
  afterAll(() => i18n.changeLanguage('pt-BR'));

  it.each(LANGUAGES)('%s não deixa nenhuma chave sem tradução', async (language) => {
    const text = await renderIn(language);
    expect(text.match(RAW_KEY)?.[0] ?? null).toBeNull();
  });

  it('cada idioma mostra os próprios textos e números', async () => {
    const portuguese = await renderIn('pt-BR');
    expect(portuguese).toContain('Cadastre os seus pokemon');
    expect(portuguese).toContain('Nv 1.273');
    expect(portuguese).toContain('Time sugerido no PvP Ranqueado, Ginásio e Mundial');
    // O link do rodapé leva o texto da tradução.
    expect(portuguese).toMatch(/Imagens dos pokemon: PokeAPI ?,/);
    expect(portuguese).toContain('Variante de Outland: só é capturada na Outland');
    expect(portuguese).toContain('Privacidade: o site não coleta dados.');
    expect(portuguese).toContain('© 2026 Davi Gurgel. Todos os direitos reservados.');

    const english = await renderIn('en-US');
    expect(english).toContain('Waiting for the sheet.');
    expect(english).toContain('Lv 1,273');
    expect(english).toContain('Suggested team in Ranked PvP, Gym and World Championship');
    expect(english).toContain('Best for the hunt');
    expect(english).toContain('Late Joiner Boost');

    const spanish = await renderIn('es-ES');
    expect(spanish).toContain('Registra tus pokemon');
    expect(spanish).toContain('Boost de los Rezagados');
    expect(spanish).toContain('No puede luchar en el Showdown');
  });

  it('o veredito põe o nome do 2º no meio da frase traduzida', async () => {
    const english = await renderIn('en-US');
    expect(english).toMatch(/more total power than the runner-up, Gengar ✨ Pokemon 1 \./);
  });

  it('o link do jogo fica dentro do subtítulo traduzido', async () => {
    await i18n.changeLanguage('es-ES');
    const html = renderToString(<Header />);
    expect(html).toMatch(/arma tu equipo en <a [^>]*href="https:\/\/pokeidle\.io\/\?ref=82DYDX7"[^>]*>PokeIdle \(pokeidle\.io\)<\/a>\./);
  });

  it('o switch de tema tem nome no idioma e começa no claro fora do navegador', async () => {
    await i18n.changeLanguage('en-US');
    const html = renderToString(<Header />);
    expect(html).toMatch(/role="switch" aria-checked="false"[^>]*title="Switch to the dark theme"/);
    expect(textOf(html)).toContain('Dark mode');
  });
});
