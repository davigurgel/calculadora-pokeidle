import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import { isOutlandSpecies, parseShortPrice } from '../../utils/market';
import { estimatePrice, queryFromPokemon } from '../../utils/pricing';
import type { Currency, MarketData } from '../../utils/types';
import { formatGrade, gradeBand, parseFicha } from '../../utils/utils';
import MarketEstimate from '../MarketEstimate/MarketEstimate';
import PokemonSprite from '../PokemonSprite/PokemonSprite';
import styles from './MarketEvaluator.module.css';

type MarketEvaluatorProps = {
  data: MarketData;
};

const CURRENCIES: Currency[] = ['coins', 'gems'];

// Cola a ficha e vê quanto o pokemon vale nas duas moedas; com o preço de um anúncio, se ele está barato.
const MarketEvaluator = ({ data }: MarketEvaluatorProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const fichaId = useId();
  const [text, setText] = useState('');
  const [listingText, setListingText] = useState('');
  const [listingCurrency, setListingCurrency] = useState<Currency>('coins');

  const pokemon = useMemo(() => (text.trim() ? parseFicha(text) : null), [text]);
  const estimates = useMemo(() => {
    if (!pokemon) return [];
    // Shiny só se vende em Gemas: nem procura em Coins.
    const currencies = pokemon.shiny ? CURRENCIES.filter((currency) => currency === 'gems') : CURRENCIES;
    return currencies.map((currency) => ({ currency, estimate: estimatePrice(data, queryFromPokemon(pokemon), currency) }));
  }, [pokemon, data]);
  const listing = listingText.trim() ? parseShortPrice(listingText) : null;
  const listingInvalid = listingText.trim() !== '' && listing === null;

  let status: string | null = null;
  if (data.sales.length === 0) status = t('market.evaluate.waitingData');
  else if (!text.trim()) status = t('market.evaluate.waitingFicha');
  else if (!pokemon) status = t('market.evaluate.unreadable');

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
                {isOutlandSpecies(pokemon.name) && <span className={styles.badge}>Outland</span>}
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
                listing={currency === listingCurrency ? listing : null}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default MarketEvaluator;
