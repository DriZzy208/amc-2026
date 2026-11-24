<div align="center">

<img src="assets/images/icon.png" alt="InfoImmo logo" width="96" height="96" />

# InfoImmo

**Know your home. Protect it.**

A preventive "Carfax" for Montréal buildings: type any address on the island and get its flood risk,
its permit history and a concrete action plan with the subsidies that pay for it.

Built in 24 hours at the [Applets Mobile Challenge 2026](#the-hackathon) (ÉTS, Montréal).

[![CI](https://github.com/DriZzy208/amc-2026/actions/workflows/ci.yml/badge.svg)](https://github.com/DriZzy208/amc-2026/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![iOS | Android](https://img.shields.io/badge/platform-iOS%20%7C%20Android-lightgrey)
[![License: MIT](https://img.shields.io/badge/license-MIT-097D6C)](LICENSE)

**English** · [Français](README.fr.md)

<img src="docs/screenshots/hero.png" alt="InfoImmo screens: search, building report, action plan and City map" width="100%" />

</div>

<details>
<summary><b>Table of contents</b></summary>

- [Why](#why)
- [Features](#features)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [How it works](#how-it-works)
- [Open data](#open-data)
- [Project structure](#project-structure)
- [The hackathon](#the-hackathon)
- [Team](#team)
- [License](#license)

</details>

## Why

In August 2024, one storm flooded thousands of basements in Montréal. Most owners do not know whether
their home is at risk, what to do about it, or which programs would pay for the work. The City, on its
side, does not know which at-risk buildings are already protected.

The data to answer all of this is public, but it is spread over a dozen datasets. InfoImmo puts it
together for one address, in plain language, in two seconds.

## Features

- 🔎 **Any address on the island.** Instant, offline autocomplete over **345,588 addresses** in every borough
  and linked city, or pick a building on the map.
- 📊 **Building report.** Year built, floors, units, lot and building area, and an overall risk score out
  of 100 (flooding, heat, storms, drought, lead service lines).
- 🌧️ **Flood risk in words.** Heavy rain, river flooding and runoff basins, explained in sentences a
  homeowner understands, always as number + word + color.
- 📜 **Permit history.** Every City building permit since 1990, live from the City's API, merged with the
  work the owner declared. A declared job gets a **Verified by permit** badge when a matching permit exists.
- 🛠️ **Action plan.** 3 to 5 concrete steps (backwater valve, sump pump, flood barrier, drain inspection,
  resilience assessment), each with an estimated cost and the real programs that fund it (RénoPlex,
  Rénoclimat).
- 📒 **My home.** Pick your home, check off the work you did, watch the progress bar fill. No account:
  everything stays on the phone.
- 🗺️ **City view.** A map of 91 neighbourhoods ranked by how many homes need protection, so the City
  knows where a subsidy campaign would matter most.
- 🌐 **French and English.** Follows the phone's language, with a FR | EN switch on the home screen.
- 🎨 **White label.** One build per city: Montréal, Laval, Longueuil and Québec brands change colors,
  font, icons and texts. Long-press the logo for a live switch.
- 🌙 Light and dark mode.

## Screenshots

| Search | Building report | Action plan |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="240" alt="Search screen" /> | <img src="docs/screenshots/building.png" width="240" alt="Building report" /> | <img src="docs/screenshots/action-plan.png" width="240" alt="Action plan" /> |
| **City map** | **Pick on the map** | **Dark mode** |
| <img src="docs/screenshots/city-map.png" width="240" alt="City map ranking neighbourhoods" /> | <img src="docs/screenshots/map-picker.png" width="240" alt="Address picker on the map" /> | <img src="docs/screenshots/building-dark.png" width="240" alt="Building report in dark mode" /> |

## Getting started

You need **Node 22+** and the **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779),
[Android](https://play.google.com/store/apps/details?id=host.exp.exponent)), or an iOS Simulator / Android emulator.

```bash
git clone https://github.com/DriZzy208/amc-2026.git
cd amc-2026
npm install
cp .env.example .env.local
npm start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). On a network that blocks local devices,
use `npm start -- --tunnel`.

| Variable (`.env.local`) | What it does |
| --- | --- |
| `EXPO_PUBLIC_USE_MOCKS` | `false` (as in `.env.example`) reads permits and the assessment roll live from donnees.montreal.ca; `true` uses demo data |
| `EXPO_PUBLIC_BRAND` | `montreal` (default), `laval`, `longueuil` or `quebec` |
| `EXPO_PUBLIC_GOOGLE_MAPS_KEY` | Only for a standalone Android build (Expo Go and iOS need none) |

| Script | |
| --- | --- |
| `npm run check` | Typecheck + lint |
| `npm test` | Home log storage tests + data validation (every address of the island through the app's own rules) |
| `npm run format` | Prettier |

## How it works

```mermaid
flowchart LR
    subgraph Offline["Embedded in the app (built once by Python scripts)"]
        A[Addresses + risk scores<br/>345k addresses]
        S[Neighbourhood aggregates<br/>+ polygons]
    end
    subgraph Live["Live: donnees.montreal.ca SQL API"]
        P[Building permits]
        R[Assessment roll]
        L[Lead service line tests]
    end
    A --> Report
    P --> Report
    R --> Report
    L --> Report
    Report[Building report] --> Plan[Action plan rules]
    Plan --> Log[My home<br/>AsyncStorage]
    Log -->|declared work| Report
    S --> City[City map]
```

- **No backend.** Heavy datasets (a 44 MB climate grid, runoff basins, fire department calls) are
  preprocessed once by the Python scripts in [`scripts/data/`](scripts/data/) into compact JSON shards that
  ship with the app and load per borough. Permits (564k rows) and the assessment roll are queried live.
- **Rules, not magic.** The action plan is a small, pure TypeScript rule engine
  ([`actionPlan.ts`](src/features/batiment/actionPlan.ts)): risk + permits + year built in, steps and
  subsidies out. The same rules are checked against every address in CI.
- **Feature folders.** Each feature (`recherche`, `batiment`, `carnet`, `ville`) owns its screens, hooks
  and data access, so four people could build in parallel without merge conflicts. Screens go through
  React Query hooks, never `fetch` directly.
- **Bilingual by design.** Texts sit next to the code that uses them, `t('Rechercher', 'Search')`, through
  a tiny dependency-free module ([`src/shared/i18n`](src/shared/i18n/)). Switching language remounts the
  app and clears the query cache.

**Stack:** Expo SDK 58 · React Native 0.88 · React 19 (React Compiler) · TypeScript · expo-router ·
TanStack Query · Reanimated · react-native-maps · AsyncStorage · Phosphor icons · Python (GeoPandas)
for the data pipeline · GitHub Actions.

## Open data

All data comes from [donnees.montreal.ca](https://donnees.montreal.ca) under CC BY 4.0 (© Ville de Montréal).

| Dataset | Used for |
| --- | --- |
| [Building permits](https://donnees.montreal.ca/dataset/permis-construction) | Permit history, "verified by permit" badge |
| [Property assessment units](https://donnees.montreal.ca/dataset/unites-evaluation-fonciere) | Year built, floors, units, areas |
| [Address points](https://donnees.montreal.ca/dataset/adresses-ponctuelles) | Search and map picker |
| [Climate change vulnerability 2025](https://donnees.montreal.ca/dataset/vulnerabilite-changements-climatiques) | Rain, river flood, heat, storm and drought levels |
| [Runoff retention basins](https://donnees.montreal.ca/dataset/cuvettes-retention-eau-ruissellement) | "In a basin" flag |
| [Fire department interventions](https://donnees.montreal.ca/dataset/interventions-service-securite-incendie-montreal) | Past flood calls per neighbourhood |
| Lead service line screening results | Water service line in the risk score |
| Reference neighbourhoods, canopy, heat islands | City map and local context |

Subsidy amounts come from the official [RénoPlex](https://montreal.ca/programmes/renoplex-subventions-la-renovation-des-immeubles-de-1-5-logements)
and [Rénoclimat](https://www.quebec.ca/habitation-territoire/chauffage-consommation-energie/aide-financiere-renovation-ecoenergetique/renoclimat/nouveautes-adaptation-inondations)
pages (read November 2026).

> [!NOTE]
> InfoImmo is a student project, not an official app of the City of Montréal or of any other city.
> The score is an estimate from open data per area, not an inspection.

## Project structure

```
src/
├── app/                 routes (expo-router), thin files that import from features/
├── features/
│   ├── recherche/       search, GPS, map picker, history
│   ├── batiment/        building report, score, permits, action plan rules
│   ├── carnet/          "My home": local storage, work tracking, progress
│   ├── ville/           City map and neighbourhood ranking
│   └── marque/          hidden live brand switcher (white-label demo)
└── shared/
    ├── brand/           brands (colors, font, icons, texts) and their registry
    ├── i18n/            t(), language detection and switch
    ├── data/ domain/    embedded data, address normalization, risk scale
    ├── api/             City SQL client, React Query provider
    └── theme/ ui/       design tokens and base components
scripts/data/            Python pipeline that builds assets/data/ + data validation
docs/                    branding, code conventions, credits
```

More: [code conventions](docs/CONVENTIONS.md) · [white labeling](docs/BRANDING.md) · [data pipeline](scripts/data/README.md) · [credits](docs/CREDITS.md)

## The hackathon

The Applets Mobile Challenge (7th edition, November 21 to 22, 2026, at ÉTS) gives
teams 24 hours to build a mobile app on a theme revealed at the start. This year's theme:
*"Propulser la ville de Montréal, une application à la fois"* (powering Montréal, one app at a time).

We were four, each owning one feature folder on its own branch, with every change going through a pull
request reviewed by a teammate. AI coding agents (Claude Code, Codex, Gemini) did much of the typing,
with a shared context file to keep them on the same conventions.

**What we would add with more time:** a guided basement inspection that refines the score, a heavy rain
alert with the three things to do right now, and sharing the home log as a PDF with a buyer or a tenant.

## Team

<table>
  <tr>
    <td align="center"><a href="https://github.com/DriZzy208"><img src="https://github.com/DriZzy208.png?size=100" width="80" alt="" /><br /><b>Noril Werlen</b></a></td>
    <td align="center"><a href="https://github.com/Joeyrs333"><img src="https://github.com/Joeyrs333.png?size=100" width="80" alt="" /><br /><b>Joeyrs333</b></a></td>
    <td align="center"><a href="https://github.com/LucaFL02"><img src="https://github.com/LucaFL02.png?size=100" width="80" alt="" /><br /><b>Luca Ferrante Lalonde</b></a></td>
    <td align="center"><a href="https://github.com/AlexandreCabana"><img src="https://github.com/AlexandreCabana.png?size=100" width="80" alt="" /><br /><b>Alexandre Cabana</b></a></td>
  </tr>
</table>

## License

Code under the [MIT License](LICENSE). Data © Ville de Montréal, CC BY 4.0. Icons and fonts keep their own
licenses, listed in [docs/CREDITS.md](docs/CREDITS.md).
