# Prompt : système de marque (white labeling) de Carnet Maison

À coller tel quel dans un agent de code (Claude Code, Codex…) lancé à la racine du repo, sur une branche
`feat/brand` créée depuis `main`. Une seule personne le lance, on merge, puis chacun design et code sa section
par-dessus. Source du design : le guide de design Carnet Maison (https://claude.ai/artifact/27tZ1yjWvXzyuKzbtFCmLx).

---

Tu ajoutes un **système de marque** à l'app Carnet Maison (Expo SDK 58, expo-router, TypeScript). Une marque est
l'organisation qui offre l'app (par défaut la Ville de Montréal). Elle change l'habillage : nom, couleurs de marque,
police, icônes, textes, programmes de subvention, centre de la carte. Le code des écrans ne change jamais d'une
marque à l'autre. Tu ne redesignes AUCUN écran : tu poses le système, la config Montréal et les règles pour les agents.

## 0. Lis d'abord

1. `AGENTS.md` et `docs/CONVENTIONS.md` (ils priment sur ce prompt en cas de conflit).
2. `src/shared/theme/` (`tokens.ts`, `useTheme.ts`), `src/shared/ui/`, `src/shared/domain/risk.ts`,
   `src/shared/data/subsidies.ts`, `src/shared/config/tabs.ts`, `src/app/_layout.tsx`, `app.config.ts`.
3. Cherche les usages actuels d'icônes (`@expo/vector-icons`, `expo-symbols`) et de couleurs en dur (`#`) dans `src/`.

Propose un plan court (liste de fichiers), puis exécute-le sans attendre de validation.

## 1. Choix de la marque : une seule valeur dans `.env`

- `EXPO_PUBLIC_BRAND=montreal` (défaut si vide ou inconnu). Pas d'écran Réglages, pas de changement à chaud.
- Ajoute la ligne dans `.env.example` (crée-le s'il n'existe pas) avec un commentaire.
- `app.config.ts` lit aussi cette valeur pour `name` (nom de l'app sur le téléphone) via la config de marque,
  sans importer de code React Native (garde `appName` dans un petit fichier pur TS si nécessaire).

## 2. Fichiers à créer

```
src/shared/brand/
  types.ts            type Brand (+ BrandColors, BrandFont, BrandIcons, Program)
  brands/montreal.ts  la config complète, marque par défaut
  brands/_template.ts modèle commenté à copier pour une nouvelle marque (non enregistré)
  registry.ts         { montreal } : la seule liste des marques connues
  index.ts            lit EXPO_PUBLIC_BRAND, exporte `brand` (la marque active) et `useBrand()`
src/shared/ui/Icon.tsx        <Icon name="home" size={24} color="primary" />
src/shared/ui/icons/montreal.ts  chemins SVG des icônes de la Ville (voir section 5)
src/shared/ui/icons/names.ts     IconName : la liste des noms sémantiques
```

## 3. Le type `Brand`

```ts
export type Brand = {
  id: string;                     // 'montreal'
  appName: string;                // 'Carnet Maison'
  cityName: string;               // 'Montréal'
  tagline: string;                // 'Connais ta maison. Protège-la.'
  colors: { light: BrandColors; dark: BrandColors };
  font: BrandFont;                // police des titres et du texte
  icons: BrandIcons;              // jeu d'icônes de la marque
  copy: {
    welcomeTitle: string;
    welcomeBody: string;
    cityTabLabel: string;         // libellé de l'onglet Ville
    cityIntro: string;
  };
  programs: SubsidyId[];          // programmes affichés en plus des programmes communs du Québec
  map: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };
  contact: { phone: string; url: string };
};

export type BrandColors = {
  primary: string; primaryDark: string; primarySoft: string; accent: string; onPrimary: string;
};

export type BrandFont = {
  // undefined = police système (San Francisco / Roboto)
  regular?: string; medium?: string; bold?: string;
  // fichiers à charger avec expo-font, ex. { 'Inter-Bold': require('@/assets/fonts/Inter-Bold.ttf') }
  files?: Record<string, number>;
};

export type BrandIcons = {
  // 'city' = icônes SVG de la Ville (section 5), 'ionicons' = @expo/vector-icons (déjà installé)
  set: 'city' | 'ionicons';
  // surcharges ponctuelles : un nom sémantique → un autre glyphe du jeu
  overrides?: Partial<Record<IconName, string>>;
};
```

## 4. Thème : la marque se branche sur les tokens existants

- `tokens.ts` garde les **neutres et états fixes** (identiques pour toutes les marques), alignés sur montreal.ca :

  | Token | Clair | Sombre |
  | --- | --- | --- |
  | background | #FFFFFF | #0B0D12 |
  | surface | #F8F9FA | #171A21 |
  | surfaceAlt | #E9ECEF | #22262F |
  | border | #CED4DA | #2C313B |
  | text | #212529 | #F2F4F8 |
  | textMuted | #637381 | #A3AAB6 |
  | success | #0DA566 | #3BC47A |
  | warning | #FFB833 | #FFC95C |
  | danger | #D3310A | #FF6B4A |
  | verified | #0079C4 | #4DA8E8 |

- Ajoute l'**échelle de risque fixe** `risk0`…`risk5` dans `tokens.ts`, hors de toute marque :

  | Niveau | Mot | Clair | Sombre | Texte dessus |
  | --- | --- | --- | --- | --- |
  | 0 | Aucun | #8A94A3 | #7D8694 | blanc |
  | 1 | Faible | #2E9E5B | #3BC47A | blanc |
  | 2 | Modéré | #9BB536 | #B5D04A | text |
  | 3 | Moyen | #E0A000 | #F2B93B | text |
  | 4 | Élevé | #E8590C | #FF7A33 | blanc |
  | 5 | Très élevé | #B42318 | #FF5A4E | blanc |

  Mets à jour `riskColor()` dans `src/shared/domain/risk.ts` pour renvoyer `risk0`…`risk5` (même signature),
  et ajoute `riskOnColor(level)` pour la couleur du texte posé dessus. Une marque ne peut pas les surcharger :
  le type `BrandColors` ne contient pas ces clés.
- `useTheme()` renvoie `colors = { ...neutres fixes, ...risque fixe, ...brand.colors[light|dark] }` et un nouveau
  champ `fonts` (`regular`, `medium`, `bold`, chacun `string | undefined`). `ColorName` inclut les nouvelles clés.
  `spacing`, `radius` et `fontSize` restent globaux (pas par marque) : xs 4, sm 8, md 12, lg 16, xl 24, xxl 32 ;
  radius sm 6, md 12, lg 20, pill 999 ; fontSize caption 13, body 16, subtitle 20, title 28, display 36.
- `Text` (shared/ui) applique `fonts.regular` ou `fonts.bold` selon le variant. Les autres composants de
  `shared/ui` utilisent `primary` / `onPrimary` comme aujourd'hui : rien d'autre à changer chez eux.
- `src/app/_layout.tsx` : charge `brand.font.files` avec `useFonts` d'expo-font (déjà installé) en gardant le
  splash affiché tant que ce n'est pas prêt, et passe `primary` comme couleur `tint` au thème de navigation.
  Change le minimum dans ce fichier et dis-le.

## 5. Icônes

- `IconName` = une liste fermée de noms **sémantiques** (pas des noms de glyphes) : `home`, `search`, `location`,
  `map`, `list`, `rain`, `flood`, `basin`, `house`, `calendar`, `document`, `camera`, `add`, `check`, `verified`,
  `warning`, `info`, `chevron-right`, `chevron-left`, `close`, `external-link`, `phone`, `money`, `tool`,
  `history`, `share`. Ajoute-en seulement si un écran existant en a besoin.
- `<Icon name size color />` dans `src/shared/ui/Icon.tsx` : `color` est un `ColorName` (jamais un hex), `size` par
  défaut 24. Il résout l'icône selon `brand.icons.set` :
  - `'city'` : chemin SVG du fichier `icons/montreal.ts`, rendu avec `react-native-svg` (inclus dans Expo Go :
    `npx expo install react-native-svg`, et dis-le).
  - `'ionicons'` ou icône absente du jeu de la marque : repli sur `Ionicons` de `@expo/vector-icons` avec une
    table `IconName → nom Ionicons`. Le repli doit toujours exister pour chaque `IconName`.
- **Icônes de la Ville** : la Ville publie ses icônes sous licence MIT dans le paquet npm
  `@villedemontreal/angular-ui` (dépôt github.com/VilledeMontreal/angular-ui, fichier `icons-dictionary`,
  objet `ICONS_DCT` : chemins SVG sur une grille 24 × 24). Télécharge le paquet une fois (`npm pack`), vérifie la
  licence MIT dans le paquet, puis copie **seulement** les chemins des icônes dont tu as besoin dans
  `icons/montreal.ts` (pas de dépendance Angular dans l'app). Ajoute la notice MIT dans `docs/CREDITS.md`.
  Si le paquet est introuvable ou que la licence n'est pas MIT, mets `set: 'ionicons'` dans la config Montréal
  et dis-le dans ta réponse.
- Remplace les `Ionicons` utilisés directement dans `src/shared/ui/` par `<Icon />`. Ne touche pas aux features
  (chacun migrera sa section), mais liste les fichiers de features qui importent encore une lib d'icônes.
- N'utilise **pas** le logo de la Ville ni ses armoiries, et rien qui laisse croire à une app officielle de la Ville.

## 6. La config Montréal (`brands/montreal.ts`)

- Couleurs (tirées de la feuille de style de montreal.ca) :
  clair `primary #097D6C`, `primaryDark #075B4F`, `primarySoft #EEFAF8`, `accent #0CB097`, `onPrimary #FFFFFF` ;
  sombre `primary #0CB097`, `primaryDark #097D6C`, `primarySoft #0F2A26`, `accent #3FD1B8`, `onPrimary #0B0D12`.
- Police : police système (`font: {}`). La police de montreal.ca (« Montreal ») est propriétaire, on ne l'embarque
  pas. Le champ existe pour qu'une autre marque puisse en charger une.
- Icônes : `{ set: 'city' }`.
- Textes : `appName 'Carnet Maison'`, `cityName 'Montréal'`, `tagline 'Connais ta maison. Protège-la.'`,
  `cityTabLabel 'Ville'`, et des textes d'accueil courts en français (2 phrases max chacun).
- Programmes : `['renoplex']` (les programmes Rénoclimat valent pour tout le Québec : garde-les communs dans
  `src/shared/data/subsidies.ts` et fais en sorte que le plan d'action combine communs + programmes de la marque).
- Carte : centre `45.5017, -73.5673`, deltas autour de `0.25`.
- Contact : `'311'`, `'https://montreal.ca'`.

## 7. Ajouter une marque = un seul fichier

`brands/_template.ts` contient une config complète commentée avec des `TODO`. Pour ajouter une ville :
copier le modèle en `brands/<ville>.ts`, remplir les valeurs, ajouter une ligne dans `registry.ts`, mettre
`EXPO_PUBLIC_BRAND=<ville>` dans `.env`. Aucun autre fichier ne change. Écris ces 4 étapes dans `docs/BRANDING.md`.
Ne crée pas de config Laval maintenant.

## 8. Règles pour les agents

Ajoute une section **« Marque et design »** dans `AGENTS.md` (courte, dans le style du fichier) :

- Couleurs : seulement `useTheme().colors`. Jamais de hex, de `rgb()` ou de couleur nommée dans `src/features/`
  ni `src/app/`.
- Risque : `riskColor()` / `riskOnColor()` et `riskLabel()`, toujours chiffre + mot + couleur. Jamais la couleur
  de marque pour signifier un risque.
- Icônes : seulement `<Icon name="…" />` de `@/shared/ui`. Pas d'import direct de `@expo/vector-icons`,
  `expo-symbols` ou d'un SVG dans une feature. Il manque une icône : ajoute le nom dans `icons/names.ts` + son
  repli Ionicons, et dis-le.
- Police : via `Text` de `@/shared/ui`, jamais de `fontFamily` dans un écran.
- Espacements, rayons et tailles : `spacing`, `radius`, `fontSize` de `useTheme()`, pas de nombres magiques.
- Textes de marque (nom de l'app, ville, accueil, programmes, contact) : `useBrand()`, jamais en dur.
- Un croquis à coder : suivre le prompt « du croquis au code » du guide de design.

Ajoute aussi une règle ESLint légère si c'est simple (`no-restricted-imports` pour `@expo/vector-icons` et
`expo-symbols` hors de `src/shared/ui/` et de `src/shared/config/tabs.ts`). Sinon, ne l'ajoute pas.

## 9. Fini quand

- `npm run check` passe.
- L'app démarre dans Expo Go avec `EXPO_PUBLIC_BRAND` vide et avec `=montreal` ; les boutons sont verts (#097D6C).
- Une valeur inconnue (`=test`) retombe sur Montréal avec un `console.warn`.
- Aucun écran n'a changé de structure.
- Petits commits clairs (`brand: types et registre`, `brand: config Montréal`, `ui: composant Icon`…),
  pas de push sur main, pas de co-author.
- Ta réponse finale liste : les fichiers partagés modifiés, la dépendance ajoutée, les features qui importent
  encore une lib d'icônes, et ce que tu n'as pas pu faire.
