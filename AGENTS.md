# AGENTS.md

App mobile Expo (React Native + TypeScript) faite en 24h pour le hackathon AMC.
4 personnes travaillent en parallèle, chacune sur sa feature, souvent avec un agent.
La règle la plus importante du repo: **tu ne modifies que les fichiers de ta feature.**

## Avant de coder

1. `docs/IDEA.md`: c'est quoi l'app, pour qui, les features.
2. `src/features/<ta-feature>/FEATURE.md`: ce que tu dois construire.
3. `src/features/example/`: le pattern à copier.
4. `docs/CONVENTIONS.md`: style de code.

Ta feature est déterminée par la branche: `feat/<feature>` ou `feat/<feature>-<suffixe>`.

## Scope (imposé, pas une suggestion)

Sur une branche `feat/<feature>`, tu peux écrire seulement dans:

- `src/features/<feature>/**`
- `src/app/<feature>/**` (routes de la feature, ex. `src/app/<feature>/[id].tsx`)
- `src/app/(tabs)/<feature>.tsx` (si la feature a un onglet)
- `assets/<feature>/**`

Tout le reste est en **lecture seule**: `src/shared/`, `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`,
`package.json`, `app.json`, config, scripts, docs, et les autres features.

Trois choses le vérifient: un hook Claude Code qui bloque l'écriture, un hook git pre-commit, et la CI sur la PR.
Ne les contourne pas (pas de `--no-verify`, pas d'écriture via shell pour passer à côté).

**Besoin de quelque chose hors scope?** (composant réutilisable, couleur dans le thème, dépendance npm,
donnée d'une autre feature): ajoute une ligne dans `src/features/<feature>/REQUESTS.md`
et fais une version locale dans ta feature en attendant. Le owner de main l'ajoute, puis `npm run sync`.

## Structure

```
src/app/                 routes expo-router (fichiers minces, importent depuis features/)
src/features/<nom>/
  FEATURE.md             spec
  REQUESTS.md            demandes hors scope
  index.ts               API publique de la feature (ce que les routes importent)
  screens/               un composant par écran
  components/            composants internes à la feature
  hooks.ts               hooks React Query
  api.ts                 accès aux données (mock pour l'instant)
  types.ts
src/shared/
  ui/                    Text, Button, Card, Input, Screen, LoadingState, EmptyState, ErrorState
  theme/                 useTheme(): colors, spacing, radius, fontSize
  api/                   http client, mock(), QueryProvider
  config/tabs.ts         onglets (géré par main)
```

## Règles de code

- Une feature n'importe **jamais** une autre feature (`@/features/...` interdit dans `src/features`, ESLint le bloque).
  Dans sa propre feature: imports relatifs. Pour shared: `@/shared/...`.
- Les écrans ne font pas de `fetch`. Écran → hook (`hooks.ts`, React Query) → `api.ts`.
- Clés React Query préfixées par le nom de la feature: `['profil', id]`.
- Toujours les composants de `@/shared/ui` et les tokens de `useTheme()`. Pas de couleurs ou tailles en dur.
- Chaque écran gère loading, erreur et vide (`LoadingState`, `ErrorState`, `EmptyState`).
- Textes de l'UI en français. Code, noms de variables et commentaires en anglais.
- Pas de nouvelle dépendance (demande dans REQUESTS.md). Si c'est vraiment nécessaire: compatible Expo Go uniquement.
- Liens entre écrans: `router.push({ pathname: '/feature/[id]', params: { id } })` (typed routes).

## Expo change vite: ne te fie pas à ta mémoire

On est sur Expo SDK 58. Avant d'utiliser une API Expo ou React Native dont tu n'es pas sûr,
vérifie la doc versionnée: https://docs.expo.dev/versions/v58.0.0/ (index: https://docs.expo.dev/llms.txt).
On teste avec **Expo Go**: pas de module natif qui n'est pas déjà dans Expo Go, ne touche pas à `ios/` ni `android/`.

## Commandes

```bash
npm start                 # serveur Expo (scanner le QR avec Expo Go)
npm run check             # typecheck + lint + scope. Doit passer avant de dire "fini".
npm run sync              # rebase sur origin/main
```

## Façon de travailler

- Propose un plan court avant de coder, attends le go.
- Petits commits clairs (`profil: liste des amis`), pas un énorme commit à la fin.
- Ne push pas sur main, ne force-push jamais. Le merge se fait par PR, reviewée par un humain.
