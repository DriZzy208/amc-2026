<div align="center">

<img src="assets/images/icon.png" alt="Logo InfoImmo" width="96" height="96" />

# InfoImmo

**Connais ta maison. Protège-la.**

Le « Carfax » préventif des bâtiments montréalais : entre n'importe quelle adresse de l'île et vois son
risque d'inondation, l'historique de ses permis et un plan d'action concret avec les subventions qui le financent.

Fait en 24 heures à l'[Applets Mobile Challenge 2026](#le-hackathon) (ÉTS, Montréal).

[![CI](https://github.com/DriZzy208/amc-2026/actions/workflows/ci.yml/badge.svg)](https://github.com/DriZzy208/amc-2026/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![iOS | Android](https://img.shields.io/badge/plateforme-iOS%20%7C%20Android-lightgrey)
[![Licence : MIT](https://img.shields.io/badge/licence-MIT-097D6C)](LICENSE)

[English](README.md) · **Français**

<img src="docs/screenshots/hero.png" alt="Écrans d'InfoImmo : recherche, fiche du bâtiment, plan d'action et carte de la Ville" width="100%" />

</div>

<details>
<summary><b>Table des matières</b></summary>

- [Pourquoi](#pourquoi)
- [Fonctionnalités](#fonctionnalités)
- [Captures d'écran](#captures-décran)
- [Démarrer](#démarrer)
- [Comment ça marche](#comment-ça-marche)
- [Données ouvertes](#données-ouvertes)
- [Structure du projet](#structure-du-projet)
- [Le hackathon](#le-hackathon)
- [Équipe](#équipe)
- [Licence](#licence)

</details>

## Pourquoi

En août 2024, un seul orage a inondé des milliers de sous-sols à Montréal. La plupart des propriétaires ne
savent pas si leur maison est à risque, quoi faire, ni quels programmes paieraient les travaux. De son côté,
la Ville ne sait pas quels bâtiments à risque sont déjà protégés.

Les données pour répondre à tout ça sont publiques, mais éparpillées dans une dizaine de jeux de données.
InfoImmo les rassemble pour une adresse, en mots simples, en deux secondes.

## Fonctionnalités

- 🔎 **Toutes les adresses de l'île.** Autocomplétion instantanée et hors ligne sur **345 588 adresses**
  dans chaque arrondissement et ville liée, ou choix d'un bâtiment sur la carte.
- 📊 **Fiche du bâtiment.** Année de construction, étages, logements, superficies du terrain et du
  bâtiment, et un score de risque global sur 100 (inondation, chaleur, tempêtes, sécheresse, plomb).
- 🌧️ **Le risque d'inondation en mots.** Pluies abondantes, crue de rivière et cuvettes, expliquées en
  phrases qu'un propriétaire comprend, toujours chiffre + mot + couleur.
- 📜 **Historique des permis.** Tous les permis de construction de la Ville depuis 1990, en direct de l'API
  de la Ville, mêlés aux travaux déclarés par le propriétaire. Un travail déclaré reçoit le badge
  **Vérifié par permis** quand un permis correspondant existe.
- 🛠️ **Plan d'action.** 3 à 5 gestes concrets (clapet antiretour, pompe submersible, batardeau, inspection
  du drain, diagnostic de résilience), chacun avec un coût estimé et les vrais programmes qui le financent
  (RénoPlex, Rénoclimat).
- 📒 **Mon carnet.** Choisis ta maison, coche les travaux faits, regarde la barre de progression se remplir.
  Aucun compte : tout reste sur le téléphone.
- 🗺️ **Vue Ville.** Une carte de 91 quartiers classés selon le nombre de foyers à protéger, pour savoir où une
  campagne de subventions aurait le plus d'effet.
- 🌐 **Français et anglais.** Suit la langue du téléphone, avec un sélecteur FR | EN sur l'écran d'accueil.
- 🎨 **Marque blanche.** Un build par ville : les marques Montréal, Laval, Longueuil et Québec changent
  couleurs, police, icônes et textes. Un appui long sur le logo change de marque en direct.
- 🌙 Mode clair et sombre.

## Captures d'écran

Captures prises en anglais ; l'app est identique en français.

| Recherche | Fiche du bâtiment | Plan d'action |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="240" alt="Écran de recherche" /> | <img src="docs/screenshots/building.png" width="240" alt="Fiche du bâtiment" /> | <img src="docs/screenshots/action-plan.png" width="240" alt="Plan d'action" /> |
| **Carte de la Ville** | **Choisir sur la carte** | **Mode sombre** |
| <img src="docs/screenshots/city-map.png" width="240" alt="Carte de la Ville qui classe les quartiers" /> | <img src="docs/screenshots/map-picker.png" width="240" alt="Choix d'une adresse sur la carte" /> | <img src="docs/screenshots/building-dark.png" width="240" alt="Fiche du bâtiment en mode sombre" /> |

## Démarrer

Il faut **Node 22+** et l'app **Expo Go** sur ton téléphone ([iOS](https://apps.apple.com/app/expo-go/id982107779),
[Android](https://play.google.com/store/apps/details?id=host.exp.exponent)), ou un simulateur iOS / émulateur Android.

```bash
git clone https://github.com/DriZzy208/amc-2026.git
cd amc-2026
npm install
cp .env.example .env.local
npm start
```

Scanne le code QR avec Expo Go (Android) ou l'appareil photo (iOS). Sur un réseau qui bloque les appareils
locaux : `npm start -- --tunnel`.

| Variable (`.env.local`) | Rôle |
| --- | --- |
| `EXPO_PUBLIC_USE_MOCKS` | `false` (comme dans `.env.example`) lit les permis et le rôle foncier en direct sur donnees.montreal.ca ; `true` utilise des données de démo |
| `EXPO_PUBLIC_BRAND` | `montreal` (par défaut), `laval`, `longueuil` ou `quebec` |
| `EXPO_PUBLIC_GOOGLE_MAPS_KEY` | Seulement pour un build Android autonome (Expo Go et iOS n'en ont pas besoin) |

| Script | |
| --- | --- |
| `npm run check` | Typecheck + lint |
| `npm test` | Tests du stockage du carnet + validation des données (chaque adresse de l'île passe par les règles de l'app) |
| `npm run format` | Prettier |

## Comment ça marche

```mermaid
flowchart LR
    subgraph Offline["Embarqué dans l'app (produit une fois par des scripts Python)"]
        A[Adresses + scores de risque<br/>345 k adresses]
        S[Agrégats par quartier<br/>+ polygones]
    end
    subgraph Live["En direct : API SQL de donnees.montreal.ca"]
        P[Permis de construction]
        R[Rôle foncier]
        L[Dépistage du plomb]
    end
    A --> Fiche
    P --> Fiche
    R --> Fiche
    L --> Fiche
    Fiche[Fiche du bâtiment] --> Plan[Règles du plan d'action]
    Plan --> Carnet[Mon carnet<br/>AsyncStorage]
    Carnet -->|travaux déclarés| Fiche
    S --> Ville[Carte de la Ville]
```

- **Aucun backend.** Les gros jeux de données (une grille climatique de 44 Mo, les cuvettes, les
  interventions des pompiers) sont prétraités une seule fois par les scripts Python de
  [`scripts/data/`](scripts/data/) en morceaux JSON compacts, embarqués dans l'app et chargés par
  arrondissement. Les permis (564 000 lignes) et le rôle foncier sont interrogés en direct.
- **Des règles, pas de magie.** Le plan d'action est un petit moteur de règles TypeScript pur
  ([`actionPlan.ts`](src/features/batiment/actionPlan.ts)) : risque + permis + année en entrée, gestes et
  subventions en sortie. Les mêmes règles sont vérifiées sur chaque adresse dans la CI.
- **Un dossier par fonctionnalité.** Chaque feature (`recherche`, `batiment`, `carnet`, `ville`) a ses
  écrans, ses hooks et son accès aux données : quatre personnes ont pu coder en parallèle sans conflit.
  Les écrans passent par des hooks React Query, jamais par `fetch`.
- **Bilingue dès la conception.** Les textes sont à côté du code qui les utilise, `t('Rechercher', 'Search')`,
  grâce à un petit module sans dépendance ([`src/shared/i18n`](src/shared/i18n/)). Changer de langue
  redessine l'app et vide le cache des requêtes.

**Stack :** Expo SDK 58 · React Native 0.88 · React 19 (React Compiler) · TypeScript · expo-router ·
TanStack Query · Reanimated · react-native-maps · AsyncStorage · icônes Phosphor · Python (GeoPandas)
pour les données · GitHub Actions.

## Données ouvertes

Toutes les données viennent de [donnees.montreal.ca](https://donnees.montreal.ca), sous licence CC BY 4.0 (© Ville de Montréal).

| Jeu de données | Sert à |
| --- | --- |
| [Permis de construction](https://donnees.montreal.ca/dataset/permis-construction) | Historique, badge « vérifié par permis » |
| [Unités d'évaluation foncière](https://donnees.montreal.ca/dataset/unites-evaluation-fonciere) | Année, étages, logements, superficies |
| [Adresses ponctuelles](https://donnees.montreal.ca/dataset/adresses-ponctuelles) | Recherche et choix sur la carte |
| [Vulnérabilité aux changements climatiques 2025](https://donnees.montreal.ca/dataset/vulnerabilite-changements-climatiques) | Niveaux de pluie, crue, chaleur, tempêtes et sécheresse |
| [Cuvettes de rétention](https://donnees.montreal.ca/dataset/cuvettes-retention-eau-ruissellement) | Indicateur « dans une cuvette » |
| [Interventions des pompiers](https://donnees.montreal.ca/dataset/interventions-service-securite-incendie-montreal) | Appels pour inondation par quartier |
| Dépistage des entrées de service en plomb | Entrée d'eau dans le score de risque |
| Quartiers de référence, canopée, îlots de chaleur | Carte de la Ville et contexte local |

Les montants des subventions viennent des pages officielles de
[RénoPlex](https://montreal.ca/programmes/renoplex-subventions-la-renovation-des-immeubles-de-1-5-logements) et de
[Rénoclimat](https://www.quebec.ca/habitation-territoire/chauffage-consommation-energie/aide-financiere-renovation-ecoenergetique/renoclimat/nouveautes-adaptation-inondations)
(lues en novembre 2026).

> [!NOTE]
> InfoImmo est un projet étudiant, pas une app officielle de la Ville de Montréal ni d'aucune autre ville.
> Le score est une estimation par secteur tirée des données ouvertes, pas une inspection.

## Structure du projet

```
src/
├── app/                 routes (expo-router), fichiers minces qui importent depuis features/
├── features/
│   ├── recherche/       recherche, GPS, choix sur la carte, historique
│   ├── batiment/        fiche, score, permis, règles du plan d'action
│   ├── carnet/          « Mon carnet » : stockage local, suivi des travaux, progression
│   ├── ville/           carte de la Ville et classement des quartiers
│   └── marque/          écran caché de changement de marque (démo marque blanche)
└── shared/
    ├── brand/           marques (couleurs, police, icônes, textes) et leur registre
    ├── i18n/            t(), détection et changement de langue
    ├── data/ domain/    données embarquées, normalisation d'adresse, échelle de risque
    ├── api/             client SQL de la Ville, fournisseur React Query
    └── theme/ ui/       tokens de design et composants de base
scripts/data/            pipeline Python qui produit assets/data/ + validation des données
docs/                    marques, conventions de code, crédits
```

Plus : [conventions de code](docs/CONVENTIONS.md) · [marque blanche](docs/BRANDING.md) · [pipeline de données](scripts/data/README.md) · [crédits](docs/CREDITS.md)

## Le hackathon

L'Applets Mobile Challenge (7e édition, 21 et 22 novembre 2026, à l'ÉTS) donne 24 heures aux équipes pour
faire une app mobile sur un thème dévoilé au départ. Le thème cette année :
*« Propulser la ville de Montréal, une application à la fois »*.

On était quatre, chacun responsable d'un dossier de feature sur sa propre branche, et chaque changement
passait par une pull request revue par un coéquipier. Des agents de code (Claude Code, Codex, Gemini) ont
écrit une bonne partie du code, avec un fichier de contexte partagé pour qu'ils suivent les mêmes conventions.

**Ce qu'on ajouterait avec plus de temps :** une inspection guidée du sous-sol qui ajuste le score, une
alerte de forte pluie avec les trois gestes à faire tout de suite, et le partage du carnet en PDF pour un
acheteur ou un locataire.

## Équipe

<table>
  <tr>
    <td align="center"><a href="https://github.com/DriZzy208"><img src="https://github.com/DriZzy208.png?size=100" width="80" alt="" /><br /><b>Noril Werlen</b></a></td>
    <td align="center"><a href="https://github.com/Joeyrs333"><img src="https://github.com/Joeyrs333.png?size=100" width="80" alt="" /><br /><b>Joeyrs333</b></a></td>
    <td align="center"><a href="https://github.com/LucaFL02"><img src="https://github.com/LucaFL02.png?size=100" width="80" alt="" /><br /><b>Luca Ferrante Lalonde</b></a></td>
    <td align="center"><a href="https://github.com/AlexandreCabana"><img src="https://github.com/AlexandreCabana.png?size=100" width="80" alt="" /><br /><b>Alexandre Cabana</b></a></td>
  </tr>
</table>

## Licence

Code sous [licence MIT](LICENSE). Données © Ville de Montréal, CC BY 4.0. Les icônes et les polices gardent
leurs propres licences, listées dans [docs/CREDITS.md](docs/CREDITS.md).
