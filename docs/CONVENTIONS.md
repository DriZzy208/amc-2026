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
- Icônes: `<Icon name="…" />` de `@/shared/ui` (voir « Marque et design » plus bas).

## Marque et design

L'app est en marque blanche (`src/shared/brand/`, voir [`BRANDING.md`](BRANDING.md)). Le code des écrans est le même pour toutes les marques.

- Couleurs : seulement `useTheme().colors`. Jamais de hex, de `rgb()` ou de couleur nommée dans `src/features/` ni `src/app/`.
- Risque : `riskColor()` / `riskOnColor()` et `riskLabel()`, toujours chiffre + mot + couleur. Jamais la couleur de marque pour signifier un risque.
- Icônes : seulement `<Icon name="…" />` de `@/shared/ui`. Il manque une icône : ajoute le nom dans `src/shared/ui/icons/names.ts` + son repli Ionicons dans `Icon.tsx`.
- Police : via `Text` de `@/shared/ui`, jamais de `fontFamily` dans un écran.
- Textes de marque (nom de l'app, ville, accueil) : `useBrand()`, jamais en dur.

## Langues

L'app est en français et en anglais (`src/shared/i18n/`). Chaque texte affiché passe par `t()`, avec les deux langues côte à côte :

```ts
t('Rechercher', 'Search');
t(`${n} permis`, `${n} permits`);
```

- Hors React (règles, libellés, erreurs), `t()` marche aussi : il lit la langue active au moment de l'appel.
  Pas de `t()` au niveau du module (une constante calculée au chargement garderait la première langue) :
  utilise une fonction, un getter ou un objet `{ fr, en }` (`Localized`) lu avec `t(objet)`.
- Dates et nombres : `intlLocale()` (`fr-CA` ou `en-CA`).
- Les données de la Ville (descriptions de permis, usages du rôle, noms de lieux) restent en français.
- Le sélecteur FR | EN est sur l'écran d'accueil. Changer de langue redessine toute l'app et vide le cache de React Query.

## Git

- Branches: `feat/<feature>`.
- Commits courts au présent, préfixés par la feature: `profil: ajoute la liste d'amis`.
- PR petite et souvent (toutes les 1-2h), squash merge.
- `git pull --rebase origin main` avant d'ouvrir une PR.
