# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Niva's Meal Planner: a phone-first, installable, offline web app for planning a 7-month-old's meals. Plain HTML, CSS and ES modules with no dependencies and no build step.

## Commands

```sh
node --test                                          # all tests
node --test --test-name-pattern="due from day 7"     # one test, by name
python -m http.server 8765 --bind 127.0.0.1          # run locally (ES modules don't load from file://)
```

There is no linter. The tests cover `data.js` and `logic.js` only; check `app.js`, `styles.css` and `sw.js` changes in a browser at phone width (360px is the tightest). There's no browser test tool in the repo, but Node's built-in `WebSocket` can drive headless Edge or Chrome over the DevTools protocol. When state changes shape, also load data made by the published version (`newState()` from `git show origin/main:logic.js`) and check nothing is lost.

## Deployment

GitHub Pages serves the root of `main` at https://nabindangol.github.io/meal-batch-planner/, so **pushing to `main` publishes the site**. The repo is public: keep personal details, including anything about the baby or family, out of files and commits (the app's name is the one agreed exception), and keep the repo-local no-reply git email.

## Architecture

Data flows one way: `data.js` (food data) → `logic.js` (pure functions, no DOM or storage) → `app.js` (screens, events, localStorage).

**Safety rules are the core invariant.** `unsafeReasons()` in `logic.js` is the only place that decides whether food text breaks the hard rules (honey, added salt or sugar, nuts that aren't ground or smooth butter, foods the NHS says to avoid). It guards three entry points:
- `MEALS` is `RAW_MEALS` filtered through it, so an unsafe built-in meal silently disappears from the app. A test fails when that happens. Reword the meal rather than loosening the rule ("peanut stew" fails, "peanut butter stew" passes).
- `batchProblem()` checks freezer batch names as they're typed.
- `parseState()` checks every batch in saved or restored data.

The app must import `MEALS` or `mealById` from `logic.js`, never `RAW_MEALS`.

The rules match whole words, including Nepali and Hindi names (`maha`, `chaku`, `achar`, `sukuti`). Phrases like "no added salt" and safe nut forms are stripped first, and anything ambiguous stays blocked. When changing a rule, add cases to both the "block" and "allow" tests. Ingredient `prep` and allergen `note` text is not scanned, because it has to name the foods it warns about.

**Ingredients are the source of truth for meals.** Allergen (a string, or an array such as lito mix's soya and gluten), iron, oily fish, extra-water reason, colour, aisle and prep advice live on `INGREDIENTS`; `logic.js` derives each meal's values from its `uses` list. A meal's `method` must not mention a food that isn't in `uses`, or its allergens go unlabelled. A keyword test catches this for tracked allergens; extend its word lists when adding foods. The extra-water label comes from an ingredient's `water` value (`'fibre'` or `'dry'`), and finger-food meals with meat or fish also count as dry.

**Benefit labels** ("Good for eyes") come from an ingredient's `gives` list, explained by `NUTRIENTS`. Add an entry only when the NHS, the British Nutrition Foundation or another citable source names that food, and leave it out otherwise: a meal with no sourced benefit must show no label. The comments in `data.js` record foods left out on purpose, such as calcium for spinach. `iron: true` follows the same rule. A meal's `source` credits the published recipe it was adapted from (`RECIPE_SOURCES`).

Other constraints on the data, enforced by tests: no beef, pork, lamb or turkey (buffalo and chicken are the meats), every ingredient used by at least one meal, and every allergen with a meal containing only that allergen so it can be introduced alone. Methods containing the phrase "Freezes well" supply the freezer name suggestions.

**State** is one versioned object, `{ version, plan, fridge, allergens, stash, log, triedBefore }`, held in `app.js` and changed only through `update()`, which mutates, saves and re-renders. `parseState()` validates it on load, on restore and when another tab changes it. Meal and ingredient ids are stored in users' data: removing or renaming a meal makes `parseState()` put a different one in its slot, while slots the user emptied stay empty (`gapsFilled` marks data where the two can be told apart). Removed ingredients drop out of `fridge`, `log` and `triedBefore`. A new top-level field should default to empty when it's missing, as `log` does, so older data and backups still load as version 1. Mark any new entry in `ALLERGENS` with `addedLater: true`, or existing saved data fails validation. Never default a missing older allergen: that could silently lose an "avoid".

**The meal log** (`log: [{ date, slot, foods, went }]`, one entry per date and slot) stores food ids rather than a meal id, so history survives a meal being renamed or removed. `foodHistory()` and `allergensNow()` work everything out from it and nothing derived is saved, so undoing an entry undoes its effects. Use `allergensNow(state)` wherever an allergen's date matters, not `state.allergens`, which holds only dates entered by hand. A refusal (`no`) counts as offering a food, but never as eating it. An entry's foods don't have to be the planned meal's: "Ate something else" (`openOther()`) logs any foods from `INGREDIENTS`, and a slot whose meal was swapped after logging looks the same. The screen then says what was logged, and a new tap replaces it. Work out allergen warnings from the logged foods, not the planned meal. There's no free-text food, because it would have no allergens or safety check. The log must never change an allergen's status: only a parent can say there was no reaction. `triedBefore` has no dates and never affects allergens. Keep the log free of streaks, targets and missed-meal prompts, because the NHS says to let the baby decide how much to eat.

**The first tastes card** is a PNG drawn on a canvas from `recentTastes()`, and nothing about it is saved. It's made to be shared, so keep names, ages, allergen statuses, totals and targets off it. Create the picture before showing the share button, because phones only allow sharing straight after a tap. The CSP blocks `blob:` images, so the preview is the canvas itself.

**Filling the week** (`fillPlan()`) only touches empty slots and uses only meals whose allergens are all cleared. It puts an iron-rich meal in every day, works in every cleared allergen each week, and caps oily fish at `MAX_OILY_FISH`, with a slight preference for published recipes. Meals picked by hand can go over that cap, so the Week screen shows a warning instead.

**Rendering** replaces the whole current screen on each change. Give interactive elements a stable `data-key`, which is how `render()` restores focus. Build DOM with the `h()` helper, which adds children as text; don't use `innerHTML`, since batch names and backups are user input. The CSP in `index.html` blocks inline scripts, inline style attributes and all third-party resources, so colours are set through the `--c` custom property. The dialog sits outside `main` and isn't redrawn, so its controls keep their own state; if a change made there redraws the button that opened it, put the focus back on closing, as `openTriedBefore()` does.

**Screens** are chosen by URL hash through `SCREENS`. `#foods` has no tab because five tabs already fill a 360px screen; it opens from the Today card.

**Dates** are local calendar days stored as `YYYY-MM-DD`. Use `localDay()`, not `toISOString()`, which gives the wrong day after midnight in British Summer Time.

**Shared origin:** other sites under `nabindangol.github.io` share this app's localStorage and cache storage. Keep the `meal-batch-planner` prefix on every key and cache name.

**Offline:** `sw.js` is network first, falling back to the cache when offline or after 3 seconds. Add any new file the app loads to its `FILES` list, or it may be missing offline.

## Content

The menu leans on Nepali home cooking (dal bhat, jaulo, lito, keema). Safety and prep wording follows the NHS pages linked in the app; check them before changing it. The app states plainly where advice comes from somewhere else, and that distinction must stay:
- The 7-day allergen repeat and the weekly egg and peanut amounts come from the BSACI/BDA parent leaflet ("at least once per week"), not the NHS. The leaflet is dated May 2018 and was due for review in May 2020, so look for a newer one before changing this.
- The "Extra sips of water" label is the planner's own suggestion. The NHS says to offer sips with meals and gives no amount, so don't add one.
- The oily fish limit of 2 a week is the NHS limit for girls.
- “10 tries or more” to get used to a food is the NHS's figure. Don't turn it into a target.
- No freezer time limit is given, because the NHS weaning pages don't state one.
