# AGENTS.md

App mobile Expo (React Native + TypeScript) faite en 24h pour le hackathon AMC.
4 personnes codent en parallèle, chacune sur sa branche avec sa partie de l'app.

## Règle principale

**Modifie seulement les fichiers de ta partie** (la feature de ta branche).
Si tu dois vraiment toucher à un fichier partagé ou à une autre partie (`src/shared/`, layouts, `package.json`,
autre feature), fais le changement le plus petit possible et dis-le clairement dans ta réponse,
pour qu'on le sache avant de merger. Pas de refactor, renommage ou reformatage de fichiers qui ne sont pas à toi.

## Avant de coder

1. `docs/IDEA.md`: l'app, les features, qui fait quoi.
2. `src/features/example/`: le pattern à suivre.
3. `docs/CONVENTIONS.md`: style de code.

## Structure

```
src/app/                 routes expo-router (fichiers minces, importent depuis features/)
src/features/<nom>/      tout le code d'une feature
  index.ts               ce que les routes importent
  screens/               un composant par écran
  components/            composants de la feature
  hooks.ts               hooks React Query
  api.ts                 accès aux données (mock pour l'instant)
  types.ts
src/shared/
  ui/                    Text, Button, Card, Input, Screen, LoadingState, EmptyState, ErrorState
  theme/                 useTheme(): colors, spacing, radius, fontSize
  api/                   http client, mock(), QueryProvider
  config/tabs.ts         onglets
```

Nouvelle feature = nouveau dossier `src/features/<nom>/` + ses routes dans `src/app/<nom>/` (ou `src/app/(tabs)/<nom>.tsx` pour un onglet).

## Règles de code

- Écran → hook (`hooks.ts`, React Query) → `api.ts`. Les écrans ne font pas de `fetch`.
- Clés React Query préfixées par le nom de la feature: `['profil', id]`.
- Composants de `@/shared/ui` et tokens de `useTheme()`. Pas de couleurs ou tailles en dur.
- Chaque écran gère loading, erreur et vide.
- Textes de l'UI en français. Code et commentaires en anglais.
- Évite d'ajouter des dépendances. Si nécessaire: `npx expo install <pkg>`, compatible Expo Go seulement, et dis-le.

## Marque et design

L'app est en marque blanche (`src/shared/brand/`, voir `docs/BRANDING.md`). Le code des écrans est le même pour toutes les marques.

- Couleurs : seulement `useTheme().colors`. Jamais de hex, de `rgb()` ou de couleur nommée dans `src/features/` ni `src/app/`.
- Risque : `riskColor()` / `riskOnColor()` et `riskLabel()`, toujours chiffre + mot + couleur. Jamais la couleur de marque pour signifier un risque.
- Icônes : seulement `<Icon name="…" />` de `@/shared/ui`. Pas d'import direct de `@expo/vector-icons`, `expo-symbols` ou d'un SVG dans une feature.
  Il manque une icône : ajoute le nom dans `src/shared/ui/icons/names.ts` + son repli Ionicons dans `Icon.tsx`, et dis-le.
- Police : via `Text` de `@/shared/ui`, jamais de `fontFamily` dans un écran.
- Espacements, rayons et tailles : `spacing`, `radius`, `fontSize` de `useTheme()`, pas de nombres magiques.
- Textes de marque (nom de l'app, ville, accueil, programmes, contact) : `useBrand()`, jamais en dur.
- Un croquis à coder : suivre le prompt « du croquis au code » du guide de design.

## Expo change vite

Expo SDK 58. En cas de doute sur une API, vérifie https://docs.expo.dev/versions/v58.0.0/
(index: https://docs.expo.dev/llms.txt). On teste avec Expo Go: pas de module natif hors Expo Go, ne touche pas à `ios/` ni `android/`.

## Commandes

```bash
npm start          # serveur Expo (QR code pour Expo Go)
npm run check      # typecheck + lint, doit passer avant de dire "fini"
```

## Git

- Propose un plan court avant de coder.
- Petits commits clairs (`profil: liste des amis`).
- Pas de push sur main, pas de force-push.
- Pas de coauthor line
