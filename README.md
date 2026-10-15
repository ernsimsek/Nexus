# NEXUS

### One card. One decision. Three rounds.

A browser-based strategy card game inspired by the round structure of **Gwent in The Witcher 3**, with original creature artwork and a neon science-fantasy identity. Build a deck, read the battlefield, and decide when to commit your strongest cards—or save them for the next round.

**38 illustrated cards · 4 starter decks · Local AI battles · English & Turkish**

![NEXUS home screen](docs/screenshots/update-final-home.png)

[Features](#features) · [Getting started](#getting-started) · [How to play](#how-to-play) · [Development](#development) · [Quality checks](#quality-checks) · [Documentation](#documentation)

## Features

- **Round-based strategy:** play one card per turn across close combat, ranged, and siege rows. Manage one opening hand across the entire match.
- **Original card collection:** 38 distinct cards with local WebP illustrations, searchable names, and filters for type, rarity, row, and effect. All cards are available in the prototype.
- **Deck building:** create, name, edit, and save custom decks, or start with one of four ready-made strategies. Choose the AI opponent's deck before a match.
- **A battlefield that stays in view:** drag cards onto valid destinations, or select a card and click/tap its destination. Your hand and pass button remain visible; crowded rows scroll horizontally.
- **Readable card details:** field cards separate artwork, name, strength, and ability. Hover or focus for a large preview; click/tap for full details and current versus base strength.
- **Local progression:** completed matches, deck choices, statistics, and playtest feedback stay in your browser. Feedback can be exported as CSV.
- **Configurable presentation:** English and Turkish, particle and glow effects, card animations, reduced-motion preferences, and keyboard-accessible dialogs.

![NEXUS battlefield with expanded card preview](docs/screenshots/readable-board-desktop.png)

<details>
<summary>View the mobile battlefield</summary>

![Mobile battlefield](docs/screenshots/readable-board-mobile.png)

</details>

## Getting started

### Requirements

- Node.js **22 or later** and npm.
- A modern browser. The documented browser targets are Chrome 111+, Safari 16.4+, and Firefox 128+; recorded UI checks were performed in Chromium.

From the project directory:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. No API keys, environment variables, account, or backend setup are required.

### Production build

```bash
npm run build
npm run preview
```

The build is generated in `dist/`. For static hosting, configure a fallback to `index.html` so direct visits to routes such as `/collection` and `/match` work.

## How to play

1. **Choose a deck and opponent.** Each deck contains exactly 20 cards, including at least 12 units. Normal cards allow two copies; Heroes allow one.
2. **Prepare your opening hand.** You receive 10 cards and may exchange up to two before the first round.
3. **Play one card per turn.** Place units in their permitted combat row. Your total score is the combined strength of all three rows after effects are applied.
4. **Pass when the trade is right.** Passing ends your participation in the current round. Your opponent can keep playing until they also pass. Playing a card already hands over the turn; you do not need to pass after each play.
5. **Compare scores and preserve your hand.** Once both players pass, the higher total wins the round. Played cards are discarded between rounds; unplayed cards remain in hand.
6. **Win two rounds.** Each player starts with two round gems. A loss removes one gem; a tied round removes one from both players. Losing the last gem loses the match. If both players lose their last gem together, the match is a draw.

> **Your opening hand must last the match.** There is no automatic draw on turns or between rounds. An empty hand automatically passes. Spies can draw cards from the remaining deck, so spending every card to win round one can still cost you the match.

### Card mechanics

| Mechanic | Effect |
| --- | --- |
| Hero | Ignores weather and special effects, including strength modifiers and scorch. |
| Agile | Choose close combat or ranged combat when placing the unit. |
| Spy | Adds strength to the opponent's row and draws up to two cards for you. |
| Medic | Revives an eligible non-Hero unit from your discard pile; its ability activates again. |
| Bond | Multiplies strength by the number of matching units in the same row. |
| Morale | Gives other non-Hero units in the same row +1 strength. |
| Muster | Brings matching copies from your hand and deck into the row. Discarded copies are excluded. |
| Weather | Reduces non-Hero base strength to 1 in the affected row on both sides. |
| Shelter | Protects its own row from weather while the unit remains on the field. |
| Clear weather | Removes all active weather effects. |
| Horn | Doubles non-Hero strength in one friendly row. Horns do not stack. |
| Decoy | Returns an eligible friendly unit to your hand and leaves a zero-strength decoy. |
| Scorch | Discards the strongest eligible non-Hero units on both sides, including ties. |
| Row burn | Targets the strongest eligible units in an enemy row with at least 10 strength. |
| Disruption | Removes an enemy row's horn while leaving its units in place. |

### Starter decks

| Deck | Strategy |
| --- | --- |
| **Nexus Vanguard** | Bonded units, spies, and horn support; preserve cards for later rounds. |
| **Rift Strategists** | Use spies, medics, and weather to build card advantage. |
| **Ember Alliance** | Combine muster packs, bonded siege units, and targeted disruption. |
| **Storm Keepers** | Support sheltered ranged units with spies, medics, and weather control. |

### Controls

Drag a hand card onto a highlighted destination, or select it and click/tap the destination. Use **Tab** to navigate and **Enter** to activate controls; **Escape** closes dialogs and cancels a selection or drag.

Weather and global scorch use the central special-card area. Horns target your rows, spies target enemy rows, and decoys target eligible units. Medics prompt you to choose a revival target after selecting their row.

## Development

### Tech stack

| Layer | Technology |
| --- | --- |
| Interface | React 18, JavaScript / JSX |
| Routing | React Router 7 with lazy-loaded pages |
| Styling | Tailwind CSS 4, custom battlefield CSS |
| Animation | Framer Motion |
| UI primitives and icons | Radix UI, Lucide React |
| Tooling | Vite 6, ESLint, TypeScript checks for JavaScript |
| Testing and persistence | Node.js test runner, versioned browser storage |

### Project structure

```text
src/
├── components/game/     Battlefield, cards, dialogs, and shared presentation
├── components/ui/       Reusable UI primitives
├── game/
│   ├── ai/              Legal-action evaluation and AI decisions
│   ├── content/         Card rules and catalog integration
│   ├── domain/          Match state, commands, scoring, and round resolution
│   └── session/         React session, placement helpers, and local persistence
├── hooks/               Shared behavior, including dialog accessibility
├── i18n/                English and Turkish messages
├── lib/                 Card catalog, starter decks, and utilities
└── pages/               Home, collection, decks, match, profile, and settings
public/art/cards/        Local card illustrations
tests/                  Rules, storage, localization, and artwork tests
scripts/                Balance simulations, benchmarks, and artwork utilities
docs/                   Review reports, screenshots, and artwork manifests
```

Start with `src/game/domain/engine.js` for game behavior, `src/game/content/roundCards.js` for card rules, `src/game/ai/chooseAction.js` for AI decisions, and `src/components/game/BattleArena.jsx` for the match interface.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Generate the production build. |
| `npm run preview` | Serve the production build locally. |
| `npm test` | Run automated tests. |
| `npm run lint` | Check code with ESLint. |
| `npm run typecheck` | Run TypeScript checks against the JavaScript project. |
| `npm run simulate:balance -- 100` | Simulate 100 games per starter-deck pairing: 1,600 games total. |
| `npm run benchmark:engine` | Measure scoring and AI decision time on a dense battlefield. |
| `npm audit` | Check dependencies against the current npm advisory database. |

### Data and deployment

Decks, completed matches, tutorial state, and feedback use versioned `nexus.rounds.*` browser records. Language and visual preferences are also persisted locally. Earlier records are preserved, and validated records from supported previous schemas can be migrated.

The game is a **local single-player prototype**. Online matchmaking, shared rankings, authentication, cloud saves, and audio are not implemented. An active match is held in memory; refreshing the page starts over. Browser storage is specific to the browser and origin, so changing the host or port uses a different set of records.

Production builds include a Content Security Policy. Card illustrations are served locally; Google Fonts supplies the interface fonts. Hosting-specific security headers should be configured by the deployment environment.

## Quality checks

The recorded review on **October 12, 2026** includes:

- **75 passing automated tests**, covering rules, invalid actions, scoring, round transitions, pass behavior, empty hands, storage validation, localization, and all 38 illustrations.
- **320 seeded matches** in the test suite checking legal actions, state immutability, and card-instance conservation.
- **1,600 additional simulated matches** across all 16 starter-deck pairings, with no unfinished matches.
- **28 page/viewport checks** across seven pages, plus mobile and landscape battle checks.
- Successful production build, lint, and type checks; **zero known dependency vulnerabilities** reported by the audit on that date.

These are dated results, not a live CI status. Run the commands above to check your checkout. Recorded browser checks used Chromium; separate Safari, Firefox, and physical-device testing is not documented.

## Documentation

- [Final update review and validation results](docs/update-final-review-2026-10-12.md)
- [Field-card readability and mobile checks](docs/readable-board-review-2026-10-12.md)
- [Neon battlefield and opening-hand design](docs/neon-arena-review-2026-10-12.md)
- [Gameplay, card expansion, and earlier quality review](docs/final-quality-review-2026-10-11.md)
- [Original artwork manifest](docs/card-art-sources.json) and [additional artwork prompts and sources](docs/new-card-art-sources.json)

Review reports currently remain in Turkish. Older reports describe earlier iterations; the gameplay rules in this README describe the current round-based game.
