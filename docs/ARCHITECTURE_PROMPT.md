# Prompt : créer l'architecture de Carnet Maison

À coller tel quel dans un agent de code (Claude Code, Codex…) lancé à la racine du repo, sur une branche
`feat/architecture`. Le but est une base qui compile, avec des mocks partout, pour que 4 personnes codent ensuite
en parallèle sans conflit. Une seule personne lance ce prompt, on merge, puis tout le monde part de `main`.

---

Tu crées l'architecture complète de l'app **Carnet Maison** dans ce repo Expo. Tu ne codes PAS les fonctionnalités :
tu poses les dossiers, les types, les contrats d'API, la navigation, les mocks et des écrans squelettes qui marchent.

## 0. Lis d'abord

1. `AGENTS.md` et `docs/CONVENTIONS.md` : règles du repo (elles priment sur ce prompt en cas de conflit).
2. `docs/IDEA.md`, `docs/PRODUCT.md`, `docs/TECH.md` : le produit et les choix techniques.
3. `src/features/example/` et `src/shared/` : le pattern à suivre (écran → hook React Query → `api.ts`).

Propose un plan court (liste de fichiers), puis exécute-le sans attendre de validation.

## 1. Principes

- 4 features, une par personne : `recherche`, `batiment`, `carnet`, `ville`. Chacune vit dans `src/features/<nom>/`.
- Tout ce que plusieurs features partagent est créé **maintenant** dans `src/shared/`, pour que personne n'ait à
  y toucher ensuite : types du domaine, client de l'API de la Ville, normalisation d'adresse, données embarquées.
- Une feature n'importe une autre feature **que par son `index.ts`**. Jamais de chemin profond
  (`@/features/carnet/api` est interdit, `@/features/carnet` est permis).
- Pas de design : composants de `@/shared/ui` et tokens de `useTheme()`, rien de plus. Pas de nouvelle lib d'UI.
- Textes de l'UI en français, code et commentaires en anglais, pas de `any`.
- Chaque écran gère loading, erreur et vide avec `LoadingState`, `ErrorState`, `EmptyState`.
- Chaque `api.ts` commence en mock (`mock()` de `@/shared/api`) sur les fixtures de démo, avec la vraie
  implémentation écrite à côté et un interrupteur unique (voir §4).

## 2. Dépendances

Installe avec `npx expo install` (toutes compatibles Expo Go) et liste-les dans la PR :
`react-native-maps`, `expo-location`, `expo-image-picker`, `@react-native-async-storage/async-storage`.
Ajoute dans `app.json` les textes de permission en français (localisation : « Pour trouver votre maison », photos :
« Pour ajouter des photos de vos travaux ») et un emplacement vide pour la clé Google Maps Android
(`android.config.googleMaps.apiKey` lu depuis `process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY` si `app.config` est
nécessaire ; sinon laisse un TODO clair). Ajoute la variable dans `.env.example`.

## 3. Domaine partagé : `src/shared/domain/`

Crée `types.ts`, `address.ts`, `index.ts`. Types exacts (ajuste les noms seulement si une convention du repo l'exige) :

```ts
export type BoroughId = 'ahuntsic-cartierville' | 'plateau-mont-royal' | 'saint-leonard';

/** Stable join key across all datasets: "<civic>|<normalized street>", e.g. "3767|rue de mentana". */
export type AddressKey = string;

export type Address = {
  key: AddressKey;
  civic: string;          // "3767" (first civic of a range)
  street: string;         // display form: "rue de Mentana"
  borough: BoroughId;
  lat: number;
  lng: number;
};

export type RiskLevel = 0 | 1 | 2 | 3 | 4 | 5;  // from the City's 2025 vulnerability grid (Pluie_c5 / Crue_c5)

export type Risk = {
  rain: RiskLevel;        // heavy rain
  flood: RiskLevel;       // river flood (0 when not applicable)
  basin: boolean;         // inside a runoff retention basin ("cuvette")
};

export type AddressRecord = Address & { risk: Risk };  // one row of the embedded addresses.json

export type Building = {
  key: AddressKey;
  yearBuilt: number | null;
  floors: number | null;
  units: number | null;
  usage: string | null;   // LIBELLE_UTILISATION
  matricule: string | null;
};

export type PermitCategory = 'backflow' | 'drain' | 'foundation' | 'waterproofing' | 'roof' | 'other';

export type Permit = {
  id: string;
  date: string;           // ISO date
  type: string;           // description_type_demande
  description: string;    // nature_travaux
  category: PermitCategory; // derived from keywords in description
};

export type WorkType = 'backflow' | 'sump-pump' | 'barrier' | 'drain' | 'foundation' | 'roof' | 'other';

/** Work declared by the owner in the local record. */
export type Work = {
  id: string;
  key: AddressKey;
  type: WorkType;
  date: string;           // ISO date
  note?: string;
  photoUri?: string;      // local file uri
  createdAt: string;
};

export type Verification = 'declared' | 'permit-verified';

export type SubsidyId = 'renoplex' | 'renoclimat-simple' | 'renoclimat-accompagne';

export type Subsidy = {
  id: SubsidyId;
  name: string;           // "Rénoclimat – Adaptation"
  provider: 'Ville de Montréal' | 'Gouvernement du Québec';
  maxAmount: string;      // "Jusqu'à 700 $"
  url: string;
};

export type ActionId = 'backflow-valve' | 'barrier' | 'sump-pump' | 'resilience-diagnosis' | 'drain-check';

export type Action = {
  id: ActionId;
  title: string;          // "Installer un clapet antiretour"
  why: string;            // one sentence tied to this building's risk
  estimatedCost: string;
  subsidies: SubsidyId[];
  workType: WorkType;     // what to log in the record once done
};

export type Sector = {
  id: string;
  name: string;
  borough: BoroughId;
  rainRisk: RiskLevel;    // dominant level
  buildingsAtRisk: number;
  buildingsProtected: number; // permit or declared backflow valve
  pastFloodCalls: number; // SIM "Inondation" interventions
};
```

`address.ts` exporte `normalizeStreet(raw: string): string` et `toAddressKey(civic: string, street: string): AddressKey`.
Règles : minuscules, accents retirés (NFD), suffixe ` (XXX)` retiré (« rue de Mentana  (MTL) »), espaces multiples
réduits à un, trim. Il exporte aussi `parsePermitLocation(emplacement: string): { civic: string; street: string } | null`
(« 3767  rue de Mentana » → civic `3767`, street `rue de Mentana`). Ajoute en commentaire les exemples suivants comme
cas attendus : `rue de Mentana  (MTL)` → `rue de mentana` ; `avenue du Mont-Royal Est` → `avenue du mont-royal est` ;
`3767  rue de Mentana` → `3767|rue de mentana`. Le script Python devra produire exactement les mêmes clés.

## 4. Données partagées : `src/shared/data/` et `src/shared/api/`

- `src/shared/api/ckan.ts` : client de l'API SQL de donnees.montreal.ca.
  `ckanSql<T>(sql: string): Promise<T[]>` qui fait un **POST** JSON `{ sql }` sur
  `https://donnees.montreal.ca/api/3/action/datastore_search_sql` (le GET ne marche pas), lit `result.records`,
  et lève `ApiError` si `success` est faux. Exporte les identifiants :
  `RESOURCES = { permits: '5232a72d-235a-48eb-ae20-bb9d501300ad', assessment: '2b9dfc3d-91d3-48de-b32c-a2a6d9417079', addresses: 'fed5fd02-5535-458e-b13f-66e7a31a6d78' }`.
  Ajoute un helper `sqlString(value)` qui échappe les apostrophes, car les noms de rue en contiennent.
  Réexporte depuis `src/shared/api/index.ts`.
- `src/shared/config/data.ts` : `export const USE_MOCKS = process.env.EXPO_PUBLIC_USE_MOCKS !== 'false';`
  Ajoute `EXPO_PUBLIC_USE_MOCKS=true` dans `.env.example`.
- `src/shared/data/fixtures.ts` : 4 adresses de démo complètes et cohérentes entre elles (une `AddressRecord`, un
  `Building`, une liste de `Permit` chacune), plus 6 `Sector`. Utilise 3767 rue de Mentana (Plateau, construit en
  1900, 2 étages, 3 logements, 6 permis de 2006 à 2016) et invente les 3 autres de façon plausible : un vieux plex
  d'Ahuntsic à risque pluie 4 sans permis clapet, une maison récente de Saint-Léonard à risque 1, une maison
  d'Ahuntsic au bord de la rivière avec `flood` 3. Marque-les `// DEMO FIXTURE, replaced by real data`.
- `src/shared/data/addresses.ts` et `sectors.ts` : chargent les fichiers `assets/data/addresses.json` et
  `assets/data/sectors.json` s'ils existent, sinon les fixtures. Crée ces deux JSON à partir des fixtures pour que
  l'app marche tout de suite. Le format des JSON est exactement `AddressRecord[]` et `Sector[]` (+ polygones, voir §5).
  Documente ce contrat en tête de fichier : c'est ce que le script Python doit produire.
- `src/shared/data/subsidies.ts` : les 3 `Subsidy` réelles (RénoPlex, Rénoclimat parcours simplifié, Rénoclimat
  parcours accompagné) avec les liens de `docs/PRODUCT.md`.

## 5. Les 4 features

Pour chacune : `index.ts`, `types.ts` (types locaux seulement), `api.ts`, `hooks.ts`, `screens/`, `components/`.
Clés React Query préfixées par le nom de la feature. Contrats à respecter (signatures exactes) :

### `recherche` (onglet « Rechercher »)
- `api.ts` : `searchAddresses(query: string, limit = 8): Promise<AddressRecord[]>` (filtre local sur
  `src/shared/data/addresses`, insensible aux accents), `nearestAddress(lat: number, lng: number): Promise<AddressRecord | null>`,
  `suggestedAddresses(): Promise<AddressRecord[]>` (les adresses de démo).
- `hooks.ts` : `useAddressSearch(query)`, `useNearestAddress()` (demande la permission avec `expo-location`, puis
  appelle `nearestAddress`), `useSuggestedAddresses()`.
- Écran `SearchScreen` : champ `Input`, liste `FlatList` des résultats, bouton « Ma maison », section
  « Adresses à essayer ». Toucher une adresse ouvre `/batiment/<key>` (clé encodée avec `encodeURIComponent`).

### `batiment` (pas d'onglet, route `/batiment/[key]`)
- `api.ts` : `getAddress(key)`, `getBuilding(key): Promise<Building>` (vraie version : `ckanSql` sur le rôle avec
  `CIVIQUE_DEBUT` et `NOM_RUE ILIKE`), `getPermits(key): Promise<Permit[]>` (vraie version : `ckanSql` sur les permis
  avec `emplacement ILIKE '<civic> %<street>'`, triés par date, `category` déduite par mots-clés).
- `actionPlan.ts` : fonction pure `buildActionPlan(input: { risk: Risk; building: Building; permits: Permit[]; works: Work[] }): Action[]`
  avec les règles de `docs/PRODUCT.md` (clapet si pluie ≥ 3 et aucun permis ou travail « backflow », batardeau si
  cuvette, pompe si pluie ≥ 4, diagnostic si crue ≥ 2, drain si construit avant 1950). Maximum 5 gestes, triés par
  importance. C'est le cœur métier : code-la vraiment, c'est la seule logique à implémenter ici.
- `hooks.ts` : `useAddress(key)`, `useBuilding(key)`, `usePermits(key)`, `useActionPlan(key)` (combine les
  précédents et `useWorks(key)` du carnet).
- Écran `BuildingScreen` avec 3 sections (onglets internes simples ou `SegmentedControl` natif, pas de lib) :
  Résumé (année, étages, logements, risque en chiffre + mot : « Faible » à « Élevé »), Historique (permis + travaux
  déclarés mélangés par date, badge « Vérifié par permis » ou « Déclaré »), Plan d'action (cartes `Card` avec
  coût, subventions et lien, sans case « Fait »). Bouton « C'est ma maison ».

### `carnet` (onglet « Mon carnet »)
- Stockage local via AsyncStorage, uniquement dans `carnet/api.ts` (clé de stockage préfixée `carnet:`).
- `api.ts` : `getHome(): Promise<AddressKey | null>`, `setHome(key)`, `listWorks(key?)`, `addWork(input: NewWork)`,
  `deleteWork(id)`, `getDoneActions(key): Promise<ActionId[]>` (calculé depuis les travaux de la maison active),
  `hasLegacyDoneActions(key): Promise<boolean>`, `setActionCompleted(key, actionId, completed)`.
  La sélection rapide crée un travail associé daté du jour, sans doublon. La désélection retire tous les
  travaux qui valident ce geste et leurs photos locales appartenant au carnet, en une écriture sérialisée.
  Aucun statut de coche indépendant n'est stocké. Seule la maison active peut être modifiée.
- `verification.ts` : fonction pure `verifyWork(work: Work, permits: Permit[]): Verification` (vrai si un permis de
  catégorie correspondante existe à ±1 an).
- `hooks.ts` : `useHome()`, `useSetHome()`, `useWorks(key?)`, `useAddWork()`, `useDeleteWork()`, `useDoneActions(key)`,
  `useLegacyDoneActions(key)`. Les mutations invalident `['carnet']`.
- `index.ts` exporte pour les autres features : `useHome`, `useSetHome`, `useWorks`, `useDoneActions`,
  `verifyWork`, `workLabel`, et les écrans.
- Écran `CarnetScreen` : ma maison ou état vide « Choisissez votre maison dans Rechercher »,
  carte « Travaux accomplis » (barre et fraction), section « Suggestion de travaux » avec sélecteurs ronds.
  La section « Mes travaux », le formulaire `AddWorkScreen` et la route `/carnet/ajouter` sont supprimés.
  Le stockage des travaux reste la source de la progression et de l'historique de la fiche.
- Le suivi réutilise `useActionChecklist(key)` exporté par `batiment/index.ts`. Il conserve les gestes déjà
  réalisés par un travail, contrairement au plan public qui adapte ses recommandations. Les permis restent pris en compte.
- `CarnetWork` étend localement `Work` avec `actionId?: ActionId`, sans modifier les types partagés figés.
  Cette précision distingue une inspection du drain ou un diagnostic des travaux génériques. Les correspondances
  sont vérifiées dans `api.ts`. Les anciens statuts `carnet:done:*` sont ignorés, avec un message explicatif.
- Ajout et suppression ne sont autorisés que pour la maison active, même depuis une ancienne route.

### `ville` (onglet « Ville »)
- `api.ts` : `listSectors(): Promise<Sector[]>`, `getSector(id)`, `getSectorShapes(): Promise<SectorShape[]>` avec
  `type SectorShape = { id: string; coordinates: { latitude: number; longitude: number }[] }` (dans `ville/types.ts`).
  Les fixtures ont des polygones simples (rectangles) dans les 3 arrondissements.
- `hooks.ts` : `useSectors()`, `useSector(id)`, `useSectorShapes()`, `usePrioritySectors()` (tri par
  `buildingsAtRisk - buildingsProtected`).
- Écrans `CityMapScreen` (`MapView` de `react-native-maps` centrée sur Montréal, un `Polygon` par secteur coloré
  selon `rainRisk` avec des couleurs du thème, liste « Secteurs prioritaires » sous la carte) et `SectorScreen`
  (route `/ville/secteur/[id]`).

## 6. Navigation

- `src/shared/config/tabs.ts` : remplace l'onglet Exemple par `recherche` (« Rechercher »), `carnet` (« Mon carnet »),
  `ville` (« Ville »), avec des SF Symbols et icônes Material cohérentes.
- Routes minces (une ou deux lignes, aucune logique) :
  `src/app/(tabs)/recherche.tsx`, `src/app/(tabs)/carnet.tsx`, `src/app/(tabs)/ville.tsx`,
  `src/app/batiment/[key].tsx`, `src/app/ville/secteur/[id].tsx`.
- Supprime `src/app/(tabs)/example.tsx` et `src/app/example/`. Garde `src/features/example/` comme référence.

## 7. Script de données (squelette seulement)

Crée `scripts/data/README.md` et `scripts/data/build_data.py` (squelette commenté, sans l'implémenter) qui décrivent
les étapes de `docs/TECH.md` (télécharger, filtrer 3 arrondissements, jointure spatiale, normalisation identique à
`address.ts`, agrégats par secteur) et écrivent `assets/data/addresses.json` et `assets/data/sectors.json` au format
du §4. Ajoute `scripts/data/requirements.txt` (geopandas, shapely, requests, unidecode).

## 8. Propriété des fichiers (à mettre dans `docs/IDEA.md`, section Features, colonne « Fichiers »)

| Lot       | Possède                                                                              |
| --------- | ------------------------------------------------------------------------------------ |
| Données   | `scripts/data/`, `assets/data/`, `src/shared/data/`, `src/shared/domain/address.ts`  |
| Recherche | `src/features/recherche/`, `src/app/(tabs)/recherche.tsx`                            |
| Fiche     | `src/features/batiment/`, `src/app/batiment/`                                        |
| Carnet    | `src/features/carnet/`, `src/app/(tabs)/carnet.tsx`, `src/app/carnet/`               |
| Ville     | `src/features/ville/`, `src/app/(tabs)/ville.tsx`, `src/app/ville/`                  |

`src/shared/domain/types.ts` est figé après ce merge : un changement de type passe par une petite PR annoncée à
toute l'équipe.

## 9. Fini quand

- `npm run check` passe (typecheck + lint).
- `npm start` : les 3 onglets s'ouvrent dans Expo Go, la recherche trouve « Mentana », la fiche affiche résumé,
  historique et plan d'action à partir des fixtures, on peut ajouter un travail avec une photo et le voir dans le
  carnet, la carte Ville affiche les polygones.
- Petits commits clairs (`architecture: types du domaine`, `architecture: onglets`…), une PR vers `main` avec le
  template du repo, la liste des dépendances ajoutées et des fichiers partagés modifiés.
- Ne touche pas à `ios/` ni `android/`, pas de push sur `main`, pas de force-push.
