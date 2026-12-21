import { renderToString } from 'react-dom/server';
import { afterAll, describe, expect, it } from 'vitest';
import ComparePage from '../pages/Compare/ComparePage';
import Footer from '../layout/Footer/Footer';
import Header from '../layout/Header/Header';
import MarketEstimate from '../pages/Market/components/MarketEstimate/MarketEstimate';
import MarketPage from '../pages/Market/MarketPage';
import PokemonDetails from '../components/PokemonDetails/PokemonDetails';
import PokemonSummary from '../pages/Market/components/PokemonSummary/PokemonSummary';
import PriceCharts from '../pages/Market/components/PriceCharts/PriceCharts';
import TopSale from '../pages/Market/components/TopSale/TopSale';
import PokemonCard from '../pages/Compare/components/PokemonCard/PokemonCard';
import RosterList from '../pages/Team/components/RosterList/RosterList';
import TeamPage from '../pages/Team/TeamPage';
import TeamResult from '../pages/Team/components/TeamResult/TeamResult';
import Verdict from '../pages/Compare/components/Verdict/Verdict';
import XpPage from '../pages/Xp/XpPage';
import XpResult from '../pages/Xp/components/XpResult/XpResult';
import gengar from '../utils/fixtures/gengar.txt?raw';
import megaDragonite from '../utils/fixtures/mega-dragonite.txt?raw';
import { LANGUAGES } from '../utils/language';
import type { Language } from '../utils/language';
import { buildTeamPlan, createRosterEntry } from '../utils/team';
import type { RosterEntry } from '../utils/types';
import { compare, parseFicha } from '../utils/utils';
import { computeXpPlan } from '../utils/xp';
import { COINS_RULE, SHINY_GEMS_RULE } from '../utils/pricing';
import i18n from './i18n';

// Chave sem tradução aparece crua na tela ("team.list.heading"): nenhuma pode sobrar.
const RAW_KEY = /\b(app|share|language|theme|tabs|arenas|common|compare|xp|team|types|footer|market)\.[a-zA-Z]+(\.[a-zA-Z]+)*\b/;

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

const gengarPokemon = (() => {
  const pokemon = parseFicha(gengar);
  if (!pokemon) throw new Error('ficha inválida');
  return pokemon;
})();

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
      <MarketPage />
      <MarketEstimate currency="coins" estimate={null} pokemon={{ ...gengarPokemon, shiny: false }} />
      <MarketEstimate currency="gems" estimate={null} pokemon={gengarPokemon} />
      {([1, 3] as const).map((count) => (
        <MarketEstimate
          key={count} currency="gems"
          pokemon={{ ...gengarPokemon, grade: count === 3 ? 5.5 : null, level: 300, shiny: count === 3 }}
          estimate={{
            currency: 'gems', speciesCount: count, familyCount: 3, distant: true, median: 1750, low: 1700, high: 1780, lastSale: Date.UTC(2026, 11, 20, 10), rule: count === 3 ? SHINY_GEMS_RULE : COINS_RULE,
            base: { median: 250, low: 200, high: 280 },
            tms: [{ kind: 'zMove', fragmentPrice: 100, total: 1000, count: 3, onSheet: true }, { kind: 'aoe', fragmentPrice: 50, total: 500, count: 1, onSheet: count === 1 }],
            missingTms: ['zMove', 'aoe'],
            sameTms: { median: 2000, low: 1800, high: 2200, count: 2 },
            floor: { count: 3, median: 4 },
            sales: [],
            references: [1, 2, 3].slice(0, count).map((id) => ({
              id, at: Date.UTC(2026, 11, 20, 10), species: 'Gengar', level: id === 2 ? 300 : 100 * id, currency: 'gems', price: 500 * id,
              shiny: false, grade: 4.5 + id * 0.5, ivTotal: id === 2 ? 127 : 120, potency: 1, quality: id === 2 ? 1.461 : 1.2,
              zMove: null, aoe: false,
              ivs: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null },
              // A do meio igual à ficha em tudo; as outras, mais fraca e mais forte que ela.
              stats: id === 2 ? { ...gengarPokemon.stats } : {
                HP: 5694 * id, ATK: 5327, DEF: 5896 / id, 'SP.ATK': 8793 * id, 'SP.DEF': 6155, SPD: 7884,
              },
              refine: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null }, refineTotal: 0,
            })),
          }}
        />
      ))}
      {[gengar, gengar.replace(/- Qualidade:[^\n]*\n/, '').replace(/- IV somado:[^\n]*\n/, '')].map((text) => {
        const pokemon = parseFicha(text);
        return pokemon ? <PokemonSummary key={text.length} pokemon={pokemon} /> : null;
      })}
      {(() => {
        const pokemon = parseFicha(gengar);
        return pokemon ? <PokemonDetails pokemon={pokemon} showPower={false} /> : null;
      })()}
      {[5.5, null].map((grade) => (
        <PriceCharts
          key={String(grade)} name="Gengar" grade={grade} level={600}
          estimates={[{ currency: 'coins', estimate: null }, {
            currency: 'gems',
            estimate: {
              currency: 'gems', speciesCount: 3, familyCount: 0, distant: false, median: 900, low: 600, high: 1200, lastSale: 0, rule: COINS_RULE,
              base: { median: 900, low: 600, high: 1200 }, tms: [], missingTms: [], sameTms: null, floor: null, references: [],
              sales: [1, 2, 3].map((id) => ({
                id, at: Date.UTC(2026, 11, 20, 10), species: 'Gengar', level: 200 * id, currency: 'gems', price: 400 * id, shiny: false,
                grade: 4.5 + id * 0.5, ivTotal: 120, potency: 1, quality: 1.2, zMove: null, aoe: false,
                ivs: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null },
                stats: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null, SPD: null },
                refine: { HP: null, ATK: null, DEF: null, 'SP.ATK': null, 'SP.DEF': null }, refineTotal: 0,
              })),
            },
          }]}
        />
      ))}
      <TopSale currency="coins" sale={null} shiny={false} />
      <TopSale currency="gems" sale={null} shiny />
      <TopSale
        currency="gems"
        shiny
        sale={{
          id: 1, at: Date.UTC(2026, 11, 20, 10), species: 'Gengar', level: 300, currency: 'gems', price: 1800, shiny: true,
          grade: 5.2, ivTotal: 150, potency: 2, quality: 1.3, zMove: 'Ghost', aoe: true,
          ivs: { HP: 31, ATK: 20, DEF: 25, 'SP.ATK': 31, 'SP.DEF': 22, SPD: 21 },
          stats: { HP: 900, ATK: 400, DEF: 500, 'SP.ATK': 1200, 'SP.DEF': 600, SPD: 700 },
          refine: { HP: 1, ATK: null, DEF: 2, 'SP.ATK': 3, 'SP.DEF': null },
          refineTotal: 6,
        }}
      />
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
    // As vendas de referência ficam lado a lado, uma coluna cada, com o stat por stat contra a ficha no nível dela.
    expect(portuguese).toContain('Stat O seu Mais barato 500 Nv 100 · Nota 5,000 · P1 Mediano 1K Nv 300 · Nota 5,500 · P1 Mais caro 1,5K');
    expect(portuguese).toContain('HP 5.694 17.082 O vendido +200% 5.694 Iguais 17.082 O vendido +200%');
    expect(portuguese).toContain('DEF 5.896 17.688 O vendido +200% 5.896 Iguais 1.965 O seu +200%');
    expect(portuguese).toContain('Com a nota e o nível do seu ~675 ~1K ~1,1K');
    // Os fatores da conta vêm da regra do mercado: shiny em Gemas e o resto.
    expect(portuguese).toContain('cada ponto multiplica o preço por ~3,3');
    expect(portuguese).toContain('o preço fica ~3× maior');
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

  it('o resumo da Mega mostra o nível inteiro, sem o ícone da Outland', async () => {
    const pokemon = parseFicha(megaDragonite);
    if (!pokemon) throw new Error('ficha inválida');
    await i18n.changeLanguage('pt-BR');
    const portuguese = textOf(renderToString(<PokemonSummary pokemon={pokemon} />));
    expect(portuguese).toContain('Nv 4.129');
    expect(portuguese).not.toContain('Variante de Outland');
    await i18n.changeLanguage('en-US');
    expect(textOf(renderToString(<PokemonSummary pokemon={pokemon} />))).toContain('Lv 4,129');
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
