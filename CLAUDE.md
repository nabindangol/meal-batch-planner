# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

7M Meal & Batch Planner: a phone-first, installable, offline web app for planning a 7-month-old's meals. Plain HTML, CSS and ES modules with no dependencies and no build step.

## Commands

```sh
node --test                                          # all tests
node --test --test-name-pattern="due from day 7"     # one test, by name
python -m http.server 8765 --bind 127.0.0.1          # run locally (ES modules don't load from file://)
```

There is no linter. The tests cover `data.js` and `logic.js` only; check `app.js`, `styles.css` and `sw.js` changes in a browser at phone width.

## Deployment

GitHub Pages serves the root of `main` at https://nabindangol.github.io/meal-batch-planner/, so **pushing to `main` publishes the site**. The repo is public: keep personal details out of files and commits, and keep the repo-local no-reply git email.

## Architecture

Data flows one way: `data.js` (food data) → `logic.js` (pure functions, no DOM or storage) → `app.js` (screens, events, localStorage).

**Safety rules are the core invariant.** `unsafeReasons()` in `logic.js` is the only place that decides whether food text breaks the hard rules (honey, added salt or sugar, nuts that aren't ground or smooth butter, foods the NHS says to avoid). It guards three entry points:
- `MEALS` is `RAW_MEALS` filtered through it, so an unsafe built-in meal silently disappears from the app. A test fails when that happens. Reword the meal rather than loosening the rule ("peanut stew" fails, "peanut butter stew" passes).
- `batchProblem()` checks freezer batch names as they're typed.
- `parseState()` checks every batch in saved or restored data.

The app must import `MEALS` or `mealById` from `logic.js`, never `RAW_MEALS`.

**Ingredients are the source of truth for meals.** Allergen, iron, oily fish, colour, aisle and prep advice live on `INGREDIENTS`; `logic.js` derives each meal's values from its `uses` list. If a meal's `method` mentions a food that isn't in `uses`, its allergens go unlabelled, and no test catches that.

Other constraints on the data, enforced by tests: no beef or pork, every ingredient used by at least one meal, and every allergen with a meal containing only that allergen so it can be introduced alone. Methods containing the phrase "Freezes well" supply the freezer name suggestions.

**State** is one versioned object, `{ version, plan, fridge, allergens, stash }`, held in `app.js` and changed only through `update()`, which mutates, saves and re-renders. `parseState()` validates it on load, on restore and when another tab changes it. Meal and ingredient ids are stored in users' data: renaming one drops it from their plan or fridge. Adding an allergen to `ALLERGENS` makes existing saved data fail validation, so handle its absence in `parseState()` at the same time.

**Rendering** replaces the whole current screen on each change. Give interactive elements a stable `data-key`, which is how `render()` restores focus. Build DOM with the `h()` helper, which adds children as text; don't use `innerHTML`, since batch names and backups are user input. The CSP in `index.html` blocks inline scripts, inline style attributes and all third-party resources, so colours are set through the `--c` custom property.

**Dates** are local calendar days stored as `YYYY-MM-DD`. Use `localDay()`, not `toISOString()`, which gives the wrong day after midnight in British Summer Time.

**Shared origin:** other sites under `nabindangol.github.io` share this app's localStorage and cache storage. Keep the `meal-batch-planner` prefix on every key and cache name.

**Offline:** `sw.js` is network first, falling back to the cache when offline or after 3 seconds. Add any new file the app loads to its `FILES` list, or it may be missing offline.

## Content

Safety and prep wording follows the NHS weaning pages linked in `index.html`; check them before changing it. The app states plainly where a figure is not from the NHS: the 7-day allergen repeat is the planner's own target, and no freezer time limit is given. Keep that distinction.
