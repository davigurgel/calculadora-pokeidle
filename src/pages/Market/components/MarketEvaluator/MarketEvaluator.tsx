import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import OutlandBadge from '../../../../components/OutlandBadge/OutlandBadge';
import PokemonSprite from '../../../../components/PokemonSprite/PokemonSprite';
import { useSpeciesMarket } from '../../../../hooks/useSpeciesMarket';
import { useLocale } from '../../../../i18n/useLocale';
import { isOutlandSpecies, parseShortPrice } from '../../../../utils/market';
import { estimatePrice, queryFromPokemon, topSale } from '../../../../utils/pricing';
import type { Currency } from '../../../../utils/types';
import { formatGrade, gradeBand, parseFicha } from '../../../../utils/utils';
import MarketEstimate from '../MarketEstimate/MarketEstimate';
import TopSale from '../TopSale/TopSale';
import styles from './MarketEvaluator.module.css';

const CURRENCIES: Currency[] = ['coins', 'gems'];

// Shiny só se vende em Gemas: nem procura em Coins, e compara só com shiny.
const currenciesFor = (shiny: boolean): Currency[] => (shiny ? ['gems'] : CURRENCIES);

// Cola a ficha e vê quanto o pokemon vale nas duas moedas, como a conta foi feita e a maior venda da espécie;
// com o preço de um anúncio, se ele está barato.
const MarketEvaluator = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  const fichaId = useId();
  const [text, setText] = useState('');
  const [listingText, setListingText] = useState('');
  const [listingCurrency, setListingCurrency] = useState<Currency>('coins');

  const pokemon = useMemo(() => (text.trim() ? parseFicha(text) : null), [text]);
  const market = useSpeciesMarket(pokemon?.name ?? null);
  const data = market.status === 'ready' ? market.market.data : null;
  const estimates = useMemo(() => {
    if (!pokemon || !data) return [];
    return currenciesFor(pokemon.shiny)
      .map((currency) => ({ currency, estimate: estimatePrice(data, queryFromPokemon(pokemon), currency) }));
  }, [pokemon, data]);
  const topSales = useMemo(() => {
    if (!pokemon || !data) return [];
    return currenciesFor(pokemon.shiny)
      .map((currency) => ({ currency, sale: topSale(data.sales, pokemon.name, currency, pokemon.shiny) }));
  }, [pokemon, data]);
  const listing = listingText.trim() ? parseShortPrice(listingText) : null;
  const listingInvalid = listingText.trim() !== '' && listing === null;

  let status: string | null = null;
  if (!text.trim()) status = t('market.evaluate.waitingFicha');
  else if (!pokemon) status = t('market.evaluate.unreadable');
  else if (market.status === 'loading' || market.status === 'idle') status = t('market.evaluate.loading', { name: pokemon.name });
  else if (market.status === 'error') status = t('market.evaluate.error', { name: pokemon.name });

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{t('market.evaluate.heading')}</h2>
      <label className={styles.field} htmlFor={fichaId}>{t('common.pastePlaceholder')}</label>
      <textarea
        id={fichaId} className={styles.text} rows={6} value={text}
        placeholder={t('common.pastePlaceholder')} onChange={(event) => setText(event.target.value)}
      />

      <div className={styles.row}>
        <label className={styles.field}>{t('market.evaluate.listingLabel')}
          <input
            className={styles.price} type="text" inputMode="decimal" value={listingText}
            placeholder={t('market.evaluate.listingPlaceholder')} onChange={(event) => setListingText(event.target.value)}
          />
        </label>
        <label className={styles.field}>{t('market.evaluate.currencyLabel')}
          <select
            className={styles.select} value={listingCurrency}
            onChange={(event) => setListingCurrency(event.target.value as Currency)}
          >
            {CURRENCIES.map((currency) => <option key={currency} value={currency}>{t(`market.currency.${currency}`)}</option>)}
          </select>
        </label>
      </div>
      {listingInvalid && <p className={styles.error}>{t('market.evaluate.listingInvalid')}</p>}

      {status && <p className={styles.status}>{status}</p>}

      {!status && pokemon && (
        <div className={styles.result}>
          <div className={styles.pokemon}>
            <PokemonSprite pokemon={pokemon} />
            <div>
              <p className={styles.name}>
                {pokemon.name}
                {pokemon.shiny ? ' ✨' : ''}
                {pokemon.grade !== null && (
                  <>
                    {' - '}
                    <span style={{ color: `var(--grade-${gradeBand(pokemon.grade)})` }}>{formatGrade(pokemon.grade, locale)}</span>
                  </>
                )}
                <OutlandBadge dexNumber={pokemon.dexNumber} />
              </p>
              <p className={styles.meta}>
                {t('common.levelShort', { level: pokemon.level })}
                {pokemon.potency !== null ? ` · P${pokemon.potency}` : ''}
                {pokemon.zMove ? ' · Z-Move' : ''}
                {pokemon.aoe ? ' · AoE' : ''}
              </p>
            </div>
          </div>
          {isOutlandSpecies(pokemon.name) && <p className={styles.note}>{t('market.evaluate.outland')}</p>}
          {pokemon.shiny && <p className={styles.note}>{t('market.evaluate.shiny')}</p>}
          <div className={styles.estimates}>
            {estimates.map(({ currency, estimate }) => (
              <MarketEstimate
                key={currency} currency={currency} estimate={estimate} name={pokemon.name} shiny={pokemon.shiny}
                grade={pokemon.grade} level={pokemon.level}
                listing={currency === listingCurrency ? listing : null}
              />
            ))}
          </div>

          <h3 className={styles.subheading}>{t('market.top.heading', { name: pokemon.name })}</h3>
          <p className={styles.note}>{t(pokemon.shiny ? 'market.top.introShiny' : 'market.top.intro')}</p>
          <div className={styles.estimates}>
            {topSales.map(({ currency, sale }) => <TopSale key={currency} currency={currency} sale={sale} shiny={pokemon.shiny} />)}
          </div>
        </div>
      )}
    </section>
  );
};

export default MarketEvaluator;
