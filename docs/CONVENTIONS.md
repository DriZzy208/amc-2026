# Conventions

Le jury évalue la qualité du code. Le but: que tout le repo ait l'air écrit par la même équipe.

## Fichiers et noms

- Composants et écrans: `PascalCase.tsx`, un composant exporté par fichier, export nommé.
- Écrans: `<Nom>Screen.tsx` dans `screens/`.
- Routes (`src/app/`): export default, une ou deux lignes, aucune logique.
- Hooks: `useQuelqueChose`, dans `hooks.ts` (ou `hooks/` si ça grossit).
- Features en kebab-case: `profil`, `carte-amis`.

## Données

```
Screen  →  hooks.ts (useQuery / useMutation)  →  api.ts  →  shared/api (http ou mock)
```

- `api.ts` est le seul fichier qui sait d'où viennent les données. Changer de mock à backend = changer ce fichier.
- Après une mutation: `queryClient.invalidateQueries({ queryKey: ['feature'] })`.
- Types dans `types.ts`, pas de `any`.

## UI

- `Screen` comme racine de chaque écran (`scroll` pour les formulaires, `padded={false}` avec une FlatList).
- `Text` avec `variant` (`display`, `title`, `subtitle`, `body`, `caption`) et `color` (un nom du thème).
- Espacements: `spacing.sm / md / lg / xl`. Coins: `radius.md / lg`.
- Listes: `FlatList`, jamais `map` dans un `ScrollView` pour une liste de longueur inconnue.
- Icônes: `Ionicons` de `@expo/vector-icons`.

## Git

- Branches: `feat/<feature>` (ou `feat/<feature>-<suffixe>` pour un 2e agent). Changements de main: `core/<sujet>`.
- Commits courts au présent, préfixés par la feature: `profil: ajoute la liste d'amis`.
- PR petite et souvent (toutes les 1-2h), squash merge.
- `npm run sync` avant d'ouvrir une PR.
