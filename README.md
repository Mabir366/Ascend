# Ascend

**An AI web map of demand and competition to help new food businesses in Bandung avoid
overcrowded locations.** Built by team Rosun Gank (Telkom University) for STACK 2026 (GDGoC ITB),
Case 2: Stronger Communities and Everyday Services.

Ascend is a web map that shows first-time food business owners in Bandung where a new coffee shop
still has room, so they can check before paying rent. It divides the city into small areas and, for
each one, counts the coffee shops within about 500 m and estimates how many the local demand usually
supports. An area is labelled **Opportunity**, **Crowded** or **Not enough demand** only when the gap
is too big to be chance; everything else stays **Fair**.

**Live demo:** https://ascend-rose-nine.vercel.app/ 

| 1,976 | 2,426 | 49% | 160 |
|---|---|---|---|
| areas of about 0.1 km² across Kota Bandung and the Telkom University area (Dayeuhkolot and Bojongsoang) | coffee shops counted from open map data and compared with local demand | lower prediction error than a population-only baseline, tested on areas the model never saw | areas flagged: 18 with room for a new shop, 142 already crowded |

## Who it is for

People opening their first small food or drink business in Bandung, for example a student starting a
coffee kiosk, who cannot pay a consultant to study locations. A busy street is not the same as room
for one more shop. Before signing a lease they want to know whether an area already has too many
similar shops, why, and which few places are worth a visit. Version 1 covers coffee shops.

**Main user journey:** pick the business type → scan the labelled map → open an area card → save up
to 10 areas → get a route to visit them.

## Features

- **Labelled hexagon map** of 1,976 areas, with district search. Low-confidence areas have a dashed
  border.
- **Area card:** coffee shops within about 500 m compared with what local demand usually supports,
  and the top three reasons behind the estimate in plain words.
- **Shortlist** of up to 10 areas, **route and travel time** to an area, optional **Locate me**.
- **Rent pins** with price and size, so cost and competition can be judged together
  (**demo data:** two illustrative spaces).
- **About** panel that explains the method, data sources and limits.
- English and Indonesian interface.

What makes it different: supply is weighed against demand; labels appear only for clear gaps; every
label has reasons; areas with weak data are marked.

**Simulated or synthetic parts, clearly identified:**

- The **rent pins** show two made-up spaces in one Opportunity area in Astanaanyar
  (`web/utils/rentSample.ts`). They are not real listings, addresses or prices; the app marks them
  "Illustration". They do not affect any label or model number.
- `docs/sim_labels.py` uses synthetic hexagons to compare label rules. Its numbers are not Bandung data.
- `pipeline/tools/make_sample_data.py` makes synthetic sample data for front-end work. The deployed map
  uses the real pipeline output (`meta.json` has `is_sample: false`); if sample data is ever loaded,
  the map shows a "sample data" badge.

## How it works

A Python pipeline turns open data into one labelled map file, and a light web app displays it. Data
moves one way, from open sources to a single checked GeoJSON file (1.3 MB). The core flow needs no
server of our own.

### How a label is made

1. **Split the city** into 1,976 H3 hexagons of about 0.1 km² each.
2. **Count what is there.** Coffee shops from Overture and OpenStreetMap are cleaned, de-duplicated
   and counted for each area plus its six neighbours (about 500 m).
3. **Estimate what demand supports.** A LightGBM count model learns how many coffee shops Bandung
   usually has for a mix of 19 signals (residents, campuses, schools, offices, transit, shops, hotels,
   health). Food outlets are never inputs, and each estimate comes from a model trained without that
   part of the city.
4. **Test the gap.** A one-sided negative binomial test (alpha 0.05, minimum gap 1 shop) labels the
   area only when the difference is bigger than chance.
5. **Explain it.** SHAP picks the three factors that move the estimate most.

**Why AI is needed:** a single ratio such as "shops per resident" misleads, because an area full of
offices or student housing supports far more cafes than its resident count suggests. The model
combines many demand signals at once; the statistical test keeps it from over-reacting to small
numbers.

### What the map shows (data v1, 25 Nov 2026)

| Label | Kota Bandung | Telkom area | All |
|---|---|---|---|
| Opportunity | 18 | 0 | 18 |
| Fair | 1,443 | 253 | 1,696 |
| Crowded | 124 | 18 | 142 |
| Not enough demand | 14 | 106 | 120 |
| **Areas** | 1,599 | 377 | 1,976 |

Example: in a Bandung Wetan area (`898c1479333ffff`), 65 coffee shops operate within about 500 m where
demand typically supports about 22 (chance alone: p = 0.0004), so it is **Crowded**. In an Astanaanyar
area (`898c14798c3ffff`) there are 6 where about 24 are usually supported (p = 0.011), so it is an
**Opportunity**. A label is a reason to look closer, not a promise of sales.

### Data checks inside the pipeline

| Check | Rule | What it did to the data |
|---|---|---|
| Closed places | Drop records marked permanently or temporarily closed | Overture leaves status empty for 99.8% of places, so "unknown" is kept and checked by sample |
| Source confidence | Keep Overture places with confidence 0.5 or higher | 45,332 of 80,052 places kept (57%) |
| Exact categories | Count only coffee shop and cafe types; leave out internet cafes, roasteries, bubble tea, juice and ice cream | 56 internet cafes filed under "cafe" were kept out |
| Duplicates | Merge records within 30 m with the same name, or within 10 m if the name is missing | 2,911 shops (2,432 Overture, 479 OSM); 2,426 inside the study area |
| Thin data | Fewer than 3 mapped places within about 500 m | 68 areas (3.4%) drawn with a dashed border |
| Export | Map file checked against JSON schemas before the app reads it | The app and pipeline cannot drift apart silently |

## Test results

Details: `docs/model_report.md` and `pipeline/data/SOURCES.md`.

| Test | Result | Verdict |
|---|---|---|
| Model vs population-only baseline (spatial 5-fold cross-validation) | Mean Poisson deviance 1.444 vs 2.833 (49% lower); Spearman 0.615 vs 0.437; LightGBM is better in all five folds | Targets met |
| Label rule on **synthetic** data (2,269 areas where supply equals demand) | A fixed threshold rule mislabelled 14.6% as Opportunity and 12.7% as Crowded; the neighbourhood test mislabelled 3.1% and 3.8% | Kept |
| Over-dispersion | Real counts vary 2.8 times more than a Poisson model assumes, so the test is negative binomial (18 Opportunity and 142 Crowded, instead of 88 and 252) | Fixed |
| Category check, 30 random records on Google Maps (`docs/sample_check_coffee.csv`) | 20% errors (6 of 30): five records that are not coffee shops (boba, Thai tea, two ice cream places, a restaurant) and one permanently closed shop | **Target of 15% not met** |
| Explanations | SHAP values add up to each prediction (largest error 1.3 × 10⁻¹⁴); five random areas checked by hand read plausibly | Passed |

Ascend has not yet been tested with users.

## Known limitations

1. The model learns where coffee shops usually are, not true demand. A gap means "different from the
   city pattern", not proven unmet demand.
2. Hotels and shops are the strongest signals (25% and 21% of gain), and they also reflect how
   completely an area is mapped.
3. The model expects 11% fewer shops than exist (2,148 vs 2,426), so Crowded is slightly more likely
   than Opportunity.
4. Some records are not coffee shops (20% error in the check above), so counts are somewhat too high.
5. Open data misses informal stalls and new shops, and some closed places may still be counted.
6. Edges are harder: per-fold Spearman runs from 0.41 to 0.69; the weak folds are low-density edges.
7. Fair covers 85.8% of areas: the test says Fair when the data cannot tell. Only 18 areas are
   Opportunity; they are candidates for a field check, not recommendations. Six of them have no mapped
   shop where 4 to 8 are expected.
8. WorldPop 2026 population is a modelled estimate.
9. Ascend does not predict revenue, profit or survival, does not handle rent payments or contracts,
   and gives no zoning or permit advice. Only Bandung and the Telkom University area are covered.

## Privacy

The shortlist stays in the browser. Location is used only after "Locate me", goes only to the routing
and IP lookup services listed below, and is not stored.

## Repository layout

- `pipeline/`: Python data pipeline (open data → demand model → labels → GeoJSON)
- `web/`: Nuxt 3 + MapLibre front end (reads the static files in `web/public/data/`)
- `docs/`: JSON schemas, model report, simulation script, figures

## Setup

### Supported environment

| Part | Requirement | Tested on |
|---|---|---|
| Web app | Node.js 20 or later, npm; a current desktop or mobile browser with WebGL | Node 24, Chromium (1440 px desktop and 375 px mobile) |
| Data pipeline | Python 3.11 or later, about 500 MB free disk for raw downloads | Python 3.12 on macOS |

No API keys or secrets are needed. Nothing secret is committed to this repository.

### Web app (local)

```bash
cd web
npm install
npm run dev          # http://localhost:3000
```

Production build and local fallback (the same static site that is deployed):

```bash
cd web
npm run generate     # writes .output/public
npm run preview
```

Deployment: Vercel (`web/vercel.json`, root directory `web`). `netlify.toml` is kept as a backup host.

### Data pipeline (optional)

Only needed to rebuild the map data; the web app already ships the latest output. Requires Python 3.11+ (developed on 3.12).

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m pipeline.run            # whole pipeline, about 15-60 min on first run (downloads)
.venv/bin/python -m pipeline.run --from train   # re-run from a later step using cached data
.venv/bin/ruff check pipeline/
```

Raw downloads are cached in `pipeline/data/raw/` and `pipeline/data/cache/` (not committed).
The last step validates the output against the JSON schemas in `docs/schema/` and
only then replaces `web/public/data/coffee_shop.geojson` and `meta.json`.

| Step | Module | Output |
|---|---|---|
| 1 Grid | `p01_grid.py` | `grid.parquet`, `config/area.yaml`, `docs/figures/grid.png` |
| 2 Sources | `sources.py` | Overture, OSM and WorldPop extracts for the study bbox |
| 3 Places | `p02_places.py` | `docs/category_check.csv`, `coffee_shops.parquet`, `mapped_pois.parquet` |
| 4 Features | `p03_features.py` | `features.parquet` |
| 5 Model | `p04_train.py` | 5 fold models, `models/metrics.json`, `oof.parquet` |
| 6 Labels | `p05_score.py` | `scores.parquet` |
| 7 Explain | `p06_explain.py` | `factors.parquet` |
| 8 Export | `p07_export.py` | `web/public/data/coffee_shop.geojson`, `meta.json` |

Label-rule simulation: `python docs/sim_labels.py`.

## Data sources and third-party resources

| Source | Version | Licence | Attribution |
|---|---|---|---|
| Overture Maps Places | release 2026-11-18.0 | CDLA Permissive 2.0 (most), Apache 2.0 (Foursquare), CC0 (AllThePlaces) | © Overture Maps Foundation |
| OpenStreetMap (Overpass API) | snapshot, see `meta.json` | ODbL 1.0 | © OpenStreetMap contributors |
| WorldPop Global2 R2025A, 100 m constrained | 2026 estimate | CC BY 4.0 | WorldPop, doi:10.5258/SOTON/WP00839 |
| OpenFreeMap basemap | public instance | free, attribution required | OpenFreeMap, OpenMapTiles, © OpenStreetMap contributors |
| Esri World Imagery (optional satellite view) | live tiles | Esri terms of use, attribution required | Esri, Maxar, Earthstar Geographics |

Details and checks: `pipeline/data/SOURCES.md`.

Online services called by the web app at run time:

| Service | Used for | When |
|---|---|---|
| OpenFreeMap tiles, Esri World Imagery | basemap and optional satellite view | always / when satellite is selected |
| OSRM public routers (`routing.openstreetmap.de`, `router.project-osrm.org`) | walking, cycling and driving route to a selected area | only when a route is requested; falls back to a straight-line estimate |
| GeoJS, ipapi.co | approximate city-level location from the IP address | only after "Locate me" and only if device location fails; the map says so |
| Google Fonts | Josefin Sans, Manrope, Space Mono, Unbounded | page load |

### Libraries

Web app (installed versions; ranges in `web/package.json`):

| Library | Version |
|---|---|
| Nuxt | 3.21.11 |
| Vue / Vue Router | 3.5.46 / 4.6.5 |
| MapLibre GL JS | 5.24.1 |
| three.js | 0.187.0 |
| Tailwind CSS (via `@nuxtjs/tailwindcss`) | module 6.14.0 |
| lucide-vue-next | 0.475.0 |
| Development: TypeScript, vue-tsc, ESLint (`@nuxt/eslint`) | 5.9.3, 2.2.12, 9.39.5 (1.17.0) |

Data pipeline (Python, pinned in `requirements.txt`):
duckdb 2.0.1, geopandas 1.2.0, h3 4.5.1, jsonschema 4.26.0, lightgbm 4.7.0, matplotlib 3.11.2, numpy 2.5.5, osmnx 2.2.0, pandas 3.1.1, pyarrow 26.0.1, pyproj 3.8.0, PyYAML 6.0.4, RapidFuzz 3.14.6, rasterio 1.5.2, requests 2.34.2, ruff 0.17.6, scikit-learn 1.9.1, scipy 1.18.1, shap 0.54.1, shapely 2.2.0, statsmodels 0.15.0.

Fonts (Google Fonts): Josefin Sans, Manrope, Space Mono, Unbounded.

## Team and contributions

Rosun Gank, Telkom University, class of 2023. Azziz, Aprilianza and Bill study Informatics (B.Sc.);
Nopri studies Information Systems (B.Sc.).

| Member | Role | Contribution |
|---|---|---|
| Azziz Abdul Ghofur | Team lead, data quality and research | Leads the team and the research: problem research, news and source checks, map coverage and local demand clues, so weak areas stay flagged; abstract and project proposal |
| Aprilianza Muhammad Yusup | Product and ML lead | Product direction and demand modelling across 1,976 areas, turning neighbourhood counts into labels: data pipeline, demand model, label rule, SHAP explanations, model report |
| Bill Stephen Sembiring | Front end and UI/UX | Visual design system, landing page and scroll storytelling, interactive hexagon map and area card |
| Nopri Anita Libertiana Saragih | Business and pitch | Business direction: what Ascend is worth to first-time owners, the freemium plan and how it is pitched; category sample check of 30 records |

## AI assistance

| Tool | Role |
|---|---|
| Claude Code (Anthropic) | Drafted parts of the data pipeline, model and label code, the model report and README, and front-end fixes; assisted the Google Maps category check |
| Claude (Anthropic) | Helped with background research, product planning documents, the interview guide and drafting the project proposal |
| Gemini (Google) | Drafted parts of the front-end code and interface text, and generated the landing page illustrations (diorama, hero background and animation frames); the rent pins reuse two of these illustrations |

The team reviewed, ran and tested all AI-assisted work. Every model and map number can be reproduced
with the commands above.
