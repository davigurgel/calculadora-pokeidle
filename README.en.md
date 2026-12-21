# PokeIdle Calculator

[Português](README.md) · **English** · [Español](README.es.md)

Tools for players of [PokeIdle](https://pokeidle.io/?ref=82DYDX7), the idle pokemon MMO played at [pokeidle.io](https://pokeidle.io/?ref=82DYDX7), in four tabs.

## Languages

The site is available in **Portuguese**, **English** and **Spanish**. The flag selector in the corner of the header switches the language right away, and the choice is saved in the browser. On the first visit, the site uses the browser's language (or Portuguese, if it isn't one of the three). Numbers follow each language's format (1.273 / 1,273).

The sheet can be pasted in any of the three languages: the site reads the sheet copied with the game in Portuguese, English or Spanish.

## Theme

The **Dark mode** switch in the header toggles between the light and the dark theme, and the choice is saved in the browser. Until you choose, the site follows the system theme, even if it changes while the page is open.

## Share

The **Share** button in the header sends the link to the home page in the open language. On mobile it opens the system share sheet; on desktop, it copies the link. Pasted into WhatsApp, Discord or a social network, the link turns into a preview with an image, title and description in that language.

Each language has its own address: `/` in Portuguese, `/en/` in English and `/es/` in Spanish. Whoever opens one of them sees the site in that language, and switching the language in the selector switches the address too. The build generates one page per language, because the bots that build the preview don't run JavaScript.

## Compare pokemon

Paste each pokemon's sheet (the **Copy for ChatGPT** button on the sheet in the game) and see which one is best, and at what.

- **Where it will fight:** each place in the game has its own level scale. They all count the full level up to 150; above that:

  | Arena | Above 150 | Example |
  | --- | --- | --- |
  | Hunt | full | — |
  | Ranked PvP, Gym and World Championship | compressed, exponent 0.45 | Lv 1,000 fights as 352 |
  | Guild War | compresses more, exponent 0.2 | Lv 1,000 fights as 219 |
  | Showdown | capped at 150 | Lv 1,000 fights as 150 |

- **Level used:** each sheet's own level, or the same level for everyone.
- **Sheet read:** each card shows the pokemon's image and its types as colored tags.
- **Clear:** erases the sheets and resets the tab, with **Undo** in the notice.
- **Result:**
  - the winner and how far ahead of the runner-up it is;
  - a ranking with a total power bar, tags for the stats where each one is best, and the level at which each one would tie with #1;
  - a side-by-side stats table, where ★ marks the highest value in each column.

Total power is the sum of HP, ATK, DEF, SP.ATK and SP.DEF. SPD is left out because it doesn't enter combat. The comparison doesn't take types, moves, range or passives into account.

## XP calculator

See how much XP is left until a level and how long it takes at your current pace.

- **Inputs:**
  - who is leveling up (trainer or pokemon);
  - current level and the progress within it, in % (as the game shows it) or in XP;
  - target level;
  - XP per hour (from the game's **Session** panel);
  - the bonuses that are already on.
- **Result:** the time until the target level, the XP left, how much is left for the next level, and the **"What if I turn on one more bonus?"** table.
- **Bonuses:** they multiply, as in the game. With any bonus checked, the site shows your XP per hour without them. The XP Boost applies only to the trainer and the Pokemon XP Boost only to the pokemon.
- **Late Joiner Boost:** calculated in stretches, ×500 up to level 3,000 and ×10 up to the target level.

The time assumes your XP per hour stays the same until the end. Since it goes up when you move to higher hunts, the real time tends to be shorter.

## Build a team

Add your pokemon with the **Add pokemon** button, which opens a window to paste the sheet. The list is saved in this browser.

- **List:** each pokemon shows its pixel art sprite and its range next to the name (e.g. "Gengar - 4🏹").
- **Types:** each card shows the pokemon's types as colored tags, and the **Types: strengths and weaknesses** accordion opens the wiki's type chart for it: what it takes more damage from (×2 or ×4), what it resists (×0.5 or ×0.25), what it is immune to, and what its types' moves are strong (×2) or weak (×0.5 or nothing) against. In the hunt these effects grow (×2 becomes ×2.5).
- **Remove and undo:** the trash can asks for confirmation, and then a notice lets you undo it for a few seconds.
- **Spreadsheet:** **Export spreadsheet** downloads the list and the settings as an .xlsx file (it opens in Excel and Google Sheets). **Import spreadsheet** loads that file back, for example in another browser or after clearing the site's data. If there is already a list, the site asks whether to replace it or add the new sheets (repeated ones are left out). The notice after the import also lets you undo it. Don't edit the pokemon sheet column: that's where the site reads the pokemon from.
- **Edit without pasting again:** for each pokemon you can change the level, role, label, Z-Move and AoE TM.
- **Composition:** you choose how many Tank, Bruiser and Carry slots the team has; whatever is left up to 5 are free slots. There is a default (1 Tank, 2 Bruisers, 2 Carries) and the **Just the 5 strongest** shortcut. If a role has no pokemon left, the slot goes to the strongest one remaining, with an ⓘ icon that explains why.
- **Suggested role:** Carry for ranged attackers (range from the PvP board, by base stats). In melee, Tank for whoever defends more than they hit and Bruiser for whoever hits harder.
- **⚔ (estimated value):** the sheet's ⚔ (the one from the "Strongest Pokemon" ranking), converted by the level scale of the chosen arena. Use it to compare your pokemon with each other: it isn't the PvP Power or the PvE Power on the game's card, which use a different formula that the wiki doesn't publish. Z-Move and AoE break ties.
- **Details in the suggested team:** each team card has a **Details** button that opens, below it, what the sheet says about the pokemon: grade, potency, quality and IV, each in the game's tier color (gray, green, blue, purple and gold), Z-Move, AoE and the table with each stat's base, IV and value. It's the same summary as in the Market tab.
- **For those outside the team:** the site tells you the level each one needs to get in and who leaves to make room.
- **Showdown:** whoever the tournament rules ban (shiny, P5, Outland variant, Z-Move or AoE TM) is left out, with the reason.
- **Hunt:** only the active pokemon fights, so the site points out a single best hunter, with no composition. Whoever has the AoE TM clears the pack in one go, so their ⚔ counts multiplied by the number of wild pokemon per pack (an editable field, default 5, because the wiki doesn't give the size). The others see the level they need to become the best for the hunt.
- **Positioning:** in PvP, Gym, World Championship and Showdown, the site draws your half of the board (the 30 squares: 6, 8, 8, 4 and 4) with a square for each team member, and explains why. Every pokemon attacks the nearest enemy, so whoever stands furthest forward gets hit first: the sturdiest one (HP × defense, at the level it fights at) goes in front, in the center. A melee pokemon that takes much less stands diagonally behind it, out of the first target but one square from the fight, and each ranged one goes on the row from which its range reaches the enemy's front. It doesn't account for the opponent's team, types or passives.
- **Set up on the board:** the button in the Positioning section opens the board with your whole list so you can set it up your way: drag each pokemon to a square (up to 5; dropping on another one swaps them, dragging back to the list takes it off) or, on mobile, tap the pokemon and then the square. A double click takes whoever is on the board off it and puts whoever is off it on the best free square, given who is already there (on an empty board, the square its stats call for). Each one gets an evaluation (good, could be better or bad) with the pros and cons of its square, by the same rules as the suggestion, and the site tells you who will be the first target. The setup is saved in this browser; **Use the suggestion** and **Clear** start over.

The pokemon images come from the [PokeAPI](https://github.com/PokeAPI/sprites) project, by the sheet's Pokédex number (the shiny version when the pokemon is shiny). Outland variants have no image there and use the normal species' one (Ancient Pupitar shows Pupitar). Their name gets a compass icon, with a tooltip that explains what an Outland variant is. Megas (the #3000 range of the Pokédex, 3000 + the species' number) also use the normal species' image (Mega Dragonite shows Dragonite), without the compass, and can play Showdown.

## Notices and license

- The footer on every tab says where the images come from and carries the notices below.
- Pokémon and pokemon names are trademarks of Nintendo, Creatures Inc. and GAME FREAK inc. The images belong to their owners.
- Unofficial fan site: not affiliated with PokeIdle, Nintendo or The Pokémon Company. The values are estimates, with no guarantee.
- **Privacy:** the site doesn't collect data. The list, board, theme and language are saved only in the user's browser. The hosting (Vercel) and the images (GitHub) receive the technical access data, such as the IP address.
- **License:** all rights reserved. The code is public to be read, but it may not be copied, modified or published without permission. See [LICENSE](LICENSE).

## Market

What a pokemon is worth, from real sales in the game's Market global history, in Coins and in Gems. The tab is under construction, and a notice at the top says prices come only from public data in the game's Market and may change as more sales come in.

- **Sales:** a collector asks for the Market global history every 30 seconds and publishes the sales every 30 minutes to the [data repository](https://github.com/davigurgel/pokeidle-mercado-dados), keeping the last 30 days. The tab reads from there only the family of the pokemon on the sheet and the TM pieces, and shows when the data was updated.
- **Cleanup:** trades between accounts of the same person (flagged by the collector) and Coins sales under 1M, which are gold changing hands rather than a price, are left out.
- **Nicks:** the collector drops nicks before publishing. They're not in the repository and never reach the site.
- **Price a pokemon:** paste the sheet and see the pokemon with everything it carries (types, score, ⚔ power, potency, quality with its "better than X%", total IV, Z-Move, AoE and the base, IV and value table of each stat) and, in Coins and in Gems (only the currencies the species sold in), the likely price, the range where half of them fell (25% to 75%) and what you get after the commission (15% in Coins; in Gems, 13% up to 500, 10% up to 5,000 and 7.5% above, by bracket), with the withdrawal value in dollars.
- **Price:** sales without a TM of the species, in the same market (Coins, Gems or shiny), are brought to the sheet's score and level, and the price is their median; the likely range is the quartiles.
  - **Score:** each extra score point multiplies the price by ~1.8.
  - **Level:** up to Lv 400 the level barely changes the price (it rises fast with training); above it, each time the level doubles the price gets ~3× higher.
  - Both factors were measured on real sales (1,198 pokemon sales on 12/21/2026), testing each sale against the others: in Coins, 81% of sales land within 25% of the estimate (75% before), and above Lv 400 the typical error dropped from ×1.86 to ×1.55. Non-shiny Gems sales are still too noisy to measure their own factors, so they use the Coins ones.
  - **Shiny in Gems** has its own rule: the score weighs more (each point ≈ ×3.3) and the level almost nothing (each doubling above Lv 400 ≈ ×1.2). With the Coins factors, a low-level shiny brought to a high level came out dozens of times pricier (a shiny Charizard Lv 3,191 gave ~20.9K Gems; with its own rule, ~8.6K, close to a similar Charizard with AoE that sold for 8.5K). On the 4,392 sales of 12/21/2026, its own rule gets 39% of shiny sales within 25% (15% before), with a typical error of ×1.45 (×2.11 before).
  - Other species of the family (evolution chain, with Outland and Mega apart) count with weight 0.1, and a sale from a week ago counts half. With no sale of the species itself, the price comes only from the family and the site warns it may be further off.
- **Compared with sales:** each card shows the species' cheapest, middle and priciest sale, with level, score and potency, and, stat by stat (HP, ATK, DEF, SP.ATK, SP.DEF and SPD), which one has more, yours or the sold one, and how many % more ("Yours +32%", "Sold +37%"), with the bigger value in bold, like in the Compare tab. The sold pokemon's stats are brought to your level (a stat is proportional to the level), to show which one was born better in each; a gap up to 2% is a tie. It also shows what each sale would be worth with your score and level. The sales sit side by side in a single table, one column each, with your stats in the first; on a phone, buttons pick which sale is shown.
- **Charts:** for each currency with sales, two charts of the species' sales: **score × price** (each sale at the price it would have at the sheet's level) and **level × price** (each sale at the price it would have at the sheet's score). That way each one shows a single effect. The dashed line is the estimate rule, the diamond is the sheet's pokemon and Lv 400 is marked. Hovering (or tabbing to) a sale shows its details, and the same sales are in a table right below.
- **Z-Move and AoE:** a Z-Move and an AoE are made of 10 fragments each, so each one raises the price by 10 times the fragment's median sale price, in the same currency. The **Z-Move and AoE** box shows the math (10 fragments × fragment price) for each one. If the sheet has the TM, it says how much it adds to the price ("The AoE adds ~3.5K Gems to the pokemon's price"; with both, also the combined amount); if not, how much it would add ("With AoE the price tends to go up by ~3.5K Gems"). Only the sheet's TMs go into the total, which shows the price without TM and with the sheet's TMs. The base uses only sales without TM. With no fragment sales in that currency, the site warns. When the species has sales with the same TMs, their price shows up for comparison.
- **Shiny apart:** with a shiny sheet, the price, the same-TM comparison and the top sale use only shiny sales (and only in Gems); without shiny, only non-shiny sales.
- **Top sale:** the species' most expensive sale in the last 30 days, in Coins and in Gems, with the date, level, score, potency, quality, TMs and the IV, value and refinement of each stat of the pokemon sold.
- **Non-shiny Gems:** prices vary a lot for the same pokemon, so the site warns the value is only a reference.
- **Gems floor:** many players sell common pokemon for up to 5 Gems. Those sales are counted separately, so they don't drag down the price of real sellers.
- **Outland:** Outland variants are worth much less than the normal form and are recognized by name (Ancient Pupitar, Furious Gyarados…). An Outland-looking name the site doesn't know triggers a warning.

## Development

    npm install
    npm run dev        # local server
    npm test           # tests (Vitest)
    npm run typecheck  # type checking (TypeScript)
    npm run build      # production build in dist/
    npm run analise:ataque  # Market sales analysis (see analises/README.md)

### Structure

    public/              # favicon, home screen icons, manifest and the link preview image (og-image.png)
    src/
    ├── index.tsx        # title, tabs, footer and the active tab (kept in the URL: #comparar, #xp, #time, #mercado)
    ├── styles/
    │   ├── index.css    # puts the global styles together, in order
    │   ├── tokens.css   # what doesn't change with the theme (font, corners, timings) and the list of color variables
    │   ├── themes/      # one file per theme: light.css and dark.css
    │   └── base.css     # page and field base styles, using only the variables
    ├── hooks/
    │   ├── useTheme.ts  # active theme: saved choice or the system's
    │   ├── useSpeciesMarket.ts # sales of a species' family and the data repository index
    │   └── useElementWidth.ts # width of an element, so charts draw at the size they have
    ├── pages/           # one folder per tab
    │   ├── Compare/     # ComparePage.tsx and, in components/, the parts only the Compare tab uses
    │   ├── Xp/          # XpPage.tsx and the parts of the XP calculator tab
    │   ├── Team/        # TeamPage.tsx and the parts of the Build a team tab
    │   └── Market/      # MarketPage.tsx and the parts of the Market tab
    ├── layout/          # the site's frame: Header, Footer and what only they use
    ├── components/      # generic, reusable components (icons, Modal, Toast, Tabs, types…)
    ├── i18n/
    │   ├── i18n.ts      # i18next setup: languages, detection and number format
    │   ├── locales/     # each language's texts: pt_BR.json, en_US.json and es_ES.json
    │   └── *.test.ts(x) # the three languages have the same keys, and no screen is left untranslated
    └── utils/
        ├── types.ts     # shared types
        ├── utils.ts     # sheet parsing, level scales and comparison
        ├── xp.ts        # XP curve, bonuses and time
        ├── team.ts      # roles, range, power and team building
        ├── typeChart.ts # type chart and each pokemon's strengths and weaknesses
        ├── outland.ts   # normal species of each Outland variant, for the image
        ├── storage.ts   # pokemon list saved in the browser
        ├── spreadsheet.ts # export and import the list as an .xlsx spreadsheet
        ├── positioning.ts # PvP board and where each team member goes
        ├── board.ts     # free setup on the board: move, evaluate and save
        ├── language.ts  # the site's languages, each one's address and picking the browser's language
        ├── meta.ts      # title, description and link preview for each language (vite.config.ts generates en/ and es/)
        ├── theme.ts     # site themes, saved choice and the system theme
        ├── market.ts    # Outland, TM piece names, short prices and sale dates
        ├── marketRepo.ts # reads the data repository's index and files
        ├── marketLoader.ts # fetches from the data repository, cached: only today's file is fetched again
        ├── family.ts    # price family: evolution chain, with Outland and Mega apart
        ├── evolutionChains.ts # evolution chain of each species (from PokeAPI)
        ├── pricing.ts   # price: sales adjusted by score and level, and TM value
        ├── priceChart.ts # Market charts: scales, ticks and the rule line
        ├── commission.ts # Market commission and the Gems withdrawal value
        ├── share.ts     # home link in the open language and the route: system share sheet or copy
        └── *.test.ts    # tests

The game rules (formulas, level scales and XP curve) follow the PokeIdle wiki at [pokeidle.io](https://pokeidle.io/?ref=82DYDX7). The tests check that wiki's numbers. The game's names in each language (Late Joiner Boost, Boost de los Rezagados…) also come from that language's wiki.

### Themes

Components don't use fixed colors: only the variables in `src/styles/tokens.css` (`--background`, `--panel`, `--ink`, `--accent`…). Each theme defines all of them with the `:root[data-theme="<id>"]` selector, and the site puts `data-theme` on `<html>`. To create a theme:

1. Copy `src/styles/themes/dark.css` (or `light.css`) to `src/styles/themes/<id>.css`, then change the selector and the colors.
2. Import the file in `src/styles/index.css`.
3. Add `{ id: '<id>', scheme: 'light' | 'dark' }` to `THEMES` in `src/utils/theme.ts`, and the id to the `themes` list in the `index.html` script (`npm test` checks that both match).

The switch toggles between the default light and dark themes in `SCHEME_THEMES`. With more than one theme of the same scheme, replace the switch with a selector.

### Texts and translations

Every text on screen lives in `src/i18n/locales`. To change or add a text, edit all three files with the same key: `npm run typecheck` flags a key that doesn't exist, and `npm test` flags a key, variable or plural form missing in any language.

This README also exists in [Portuguese](README.md) and [Spanish](README.es.md): when you change one, update the other two.
