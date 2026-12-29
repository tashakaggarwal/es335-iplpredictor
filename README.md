# IPL 2027 Win Probability Predictor

[![CI](https://github.com/tashakaggarwal/es335-iplpredictor/actions/workflows/ci.yml/badge.svg)](https://github.com/tashakaggarwal/es335-iplpredictor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Real-time second-innings win probability predictor for **IPL 2027** run chases. Built with a zero-backend static web app (`index.html`, `site/inference.js`, `site/app.js`), official IPL 2027 squads, empirical Duckworth–Lewis–Stern (DLS) resource curves, venue-par normalization, and exact linear feature attributions.

---

## Features

- **Live Match Predictor (39-Feature Model):** Track any IPL 2027 chase over by over with customizable Batting & Bowling Playing 11s + Impact Player from all 10 official IPL 2027 squads, automatic career strike-rate and bowling-economy lookups, remaining bowling-quota tracking, venue par adjustments, live win-probability worm chart, and top log-odds drivers ("Why X%?").
- **Scenario Simulator (11-Feature Model):** Instantly test any match state (target, overs completed, runs scored, wickets lost) with DLS par differentials and feature attributions.
- **Full-History Training Pipeline (`src/ipl_winprob/`):** Parses Cricsheet IPL ball-by-ball JSONs (`2008–2026`), fits a count-weighted empirical DLS resource curve across all seasons, tunes L2 regularization via match-grouped CV, trains on 100% of historical IPL data with recency weighting, and exports `site/data/site_data.json` with verified `< 1e-6` Python-to-JS parity.

---

## Quickstart

Requires **Python 3.10+** and **Node.js 18+** (for JS parity tests).

```bash
# 1. Install package & dev tools
pip install -e ".[dev]"

# 2. Download the latest Cricsheet IPL ball-by-ball JSON archive into data/raw/
python scripts/download_data.py

# 3. Train on all available IPL seasons (2008–2026) and export site/data/site_data.json
python -m ipl_winprob.pipeline

# 4. Run automated tests & linter
pytest
ruff check src scripts tests

# 5. Launch the web app locally
python -m http.server 8000
```

---

## Repository Layout

```text
index.html                      Static web app (Live Match Predictor + Scenario Simulator)
site/
  app.js                        Live tracker, Playing 11 editor, SVG worm chart & Scenario Simulator
  inference.js                  Zero-dependency browser + Node.js inference & attribution engine
  style.css                     Day / Night match responsive UI styling
  data/site_data.json           Exported model weights, DLS curves, venue stats & IPL 2027 squads
src/ipl_winprob/
  constants.py                  Canonical team/venue maps, shrinkage priors, 39 feature definitions
  parse.py                      Cricsheet JSON parser & unified player serving profiles
  squads_2027.py                Official IPL 2027 squads & default Playing 12 rosters
  dls.py                        Count-weighted empirical exponential DLS resource curve
  features.py                   Past-only historical features & temporal leakage audit
  models.py                     Recency-weighted match-grouped CV & logistic regression
  export.py                     Production site_data.json exporter with sklearn parity checks
  pipeline.py                   End-to-end full-data training CLI (`python -m ipl_winprob.pipeline`)
scripts/
  download_data.py              Downloads Cricsheet IPL ball-by-ball JSON archive into data/raw/
  player_names.py               Full player display-name mapping
tests/
  test_parse.py                 Cricket delivery rules, serving shrinkage & IPL 2027 squad integrity
  test_dls.py                   DLS curve monotonicity & boundary checks
  test_leakage.py               Past-only historical feature audit
  test_js_parity.py             Node.js CI parity (<1e-12 vs Python) & bowling-quota regression
```

---

## License & Data Attribution

- Code is licensed under the [MIT License](LICENSE).
- Historical IPL ball-by-ball data is sourced from [Cricsheet](https://cricsheet.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
