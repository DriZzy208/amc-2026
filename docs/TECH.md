# Carnet Maison : fiche technique

Version du 21 novembre 2026. Copie de travail du doc partagé : https://claude.ai/artifact/SCtEJ9sEiFtNck3y8u5ttG

## Stack et architecture

On garde le template du repo (Expo SDK 58, TypeScript, expo-router, React Query) sans backend. L'app combine des
données en direct et des données prétraitées embarquées.

| Couche                         | Choix                                                                              | Pourquoi                                                      |
| ------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Permis + rôle foncier          | En direct : API SQL de donnees.montreal.ca (`datastore_search_sql`, POST)          | 564 000 permis, trop gros à embarquer, ~1,5 s par requête     |
| Adresses des 3 arrondissements | JSON embarqué (adresse normalisée → lat/lng)                                       | Autocomplétion instantanée, marche hors ligne                 |
| Risque pluie / crue / cuvette  | JSON embarqué (adresse → scores), produit par le script Python                     | Le fichier source fait 44 Mo et n'est pas dans l'API          |
| Agrégats Ville par secteur     | JSON / GeoJSON embarqué et simplifié                                               | Carte rapide sans calcul sur le téléphone                     |
| Plan d'action                  | Règles en TypeScript (risque + permis + année → gestes + subventions)              | Simple, testable, sans réseau                                 |
| Carnet du propriétaire         | Stockage local sur le téléphone, photos en fichiers locaux                         | Pas de compte                                                 |

Dépendances à ajouter avec `npx expo install` (toutes compatibles Expo Go) : `react-native-maps` (carte),
`expo-location` (Ma maison), `expo-image-picker` (photos), `@react-native-async-storage/async-storage` (carnet).

Carte : `react-native-maps`. Elle marche dans Expo Go et ses polygones suffisent pour 3 arrondissements. Pour l'APK
Android, il faut une clé Google Maps dans `app.json`. Sur iOS, Apple Maps sans clé. MapLibre demande un build de
développement, donc on l'évite en 24 h.

### Identifiants des ressources (CKAN)

| Donnée                     | `resource_id`                          | Champs utiles                                                                                         |
| -------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Permis                     | `5232a72d-235a-48eb-ae20-bb9d501300ad` | `emplacement` (« 3767  rue de Mentana », double espace), `date_emission`, `description_type_demande`, `nature_travaux`, `latitude`, `longitude` |
| Unités d'évaluation        | `2b9dfc3d-91d3-48de-b32c-a2a6d9417079` | `CIVIQUE_DEBUT`, `CIVIQUE_FIN`, `NOM_RUE` (« rue de Mentana  (MTL) »), `ANNEE_CONSTRUCTION`, `ETAGE_HORS_SOL`, `NOMBRE_LOGEMENT`, `MATRICULE83`, `ID_UEV` |
| Adresses ponctuelles       | `fed5fd02-5535-458e-b13f-66e7a31a6d78` | `ADDR_DE`, `ADDR_A`, `SPECIFIQUE`, `GENERIQUE`, `LATITUDE`, `LONGITUDE`                                |

`datastore_search_sql` marche seulement en POST JSON (`{"sql": "..."}`) ; en GET il répond « Valeur manquante ».
Les noms de colonnes en majuscules doivent être entre guillemets doubles dans le SQL.

## Pipeline de données

Un script Python (geopandas) tourne une seule fois sur un ordi de l'équipe et produit les JSON mis dans le repo.

1. Télécharger les adresses ponctuelles, la vulnérabilité 2025 (SHP C5, 44 Mo) et les cuvettes 2021 (SHP simplifié, 38 Mo).
2. Garder seulement Ahuntsic-Cartierville, Plateau-Mont-Royal et Saint-Léonard.
3. Jointure spatiale : pour chaque adresse, le carré de 25 m qui la contient → `pluie` (0 à 5), `crue`, `cuvette`.
4. Normaliser chaque adresse en clé `numero|rue` : minuscules, sans accents, espaces multiples réduits, suffixe
   `(MTL)` retiré. La même fonction existe en TypeScript pour les requêtes de permis.
5. Agréger par secteur (quartier ou carré de 250 m) : bâtiments à risque, part avec un permis « clapet »,
   inondations des pompiers.
6. Sortie : `addresses.json` (adresse, lat/lng, scores) et `sectors.geojson` (polygones simplifiés + agrégats).
   Cible : moins de 5 Mo au total.

Requêtes en direct (dans `api.ts`) :

- Fiche : `SELECT "ANNEE_CONSTRUCTION", "ETAGE_HORS_SOL", "NOMBRE_LOGEMENT" … FROM "<rôle>" WHERE "CIVIQUE_DEBUT" = 'n' AND "NOM_RUE" ILIKE 'rue%'`.
- Permis : `SELECT date_emission, description_type_demande, nature_travaux FROM "<permis>" WHERE emplacement ILIKE 'n %rue' ORDER BY date_emission`.
- Badge « vérifié par permis » : mots-clés dans `nature_travaux` (clapet, drain, imperméabilisation, fondation).

## Liste des tâches

25 tâches : environ 43 h pour le MVP et 6 h de bonus, soit 10 à 12 h par personne. Les 4 lots suivent les dossiers
`src/features/`.

| #   | Tâche                                                                             | Lot       | Estimation | Dépend de | Priorité | Responsable |
| --- | --------------------------------------------------------------------------------- | --------- | ---------- | --------- | -------- | ----------- |
| 1   | Script Python : télécharger et filtrer les 3 arrondissements                      | Données   | 1,5 h      |           | MVP      |             |
| 2   | Script Python : jointure spatiale adresse → pluie, crue, cuvette                  | Données   | 2 h        | 1         | MVP      |             |
| 3   | Script Python : agrégats par secteur → `sectors.geojson`                          | Données   | 2 h        | 2         | MVP      |             |
| 4   | Fonction de normalisation d'adresse (Python + TS, mêmes résultats)                | Données   | 1 h        |           | MVP      |             |
| 5   | Choisir les 4 adresses de démo avec les vraies données                            | Données   | 1 h        | 2         | MVP      |             |
| 6   | Types partagés (`Building`, `Permit`, `Risk`, `Action`) et données mock           | Partagé   | 1 h        |           | MVP      |             |
| 7   | Onglets : Rechercher, Mon carnet, Ville                                           | Partagé   | 0,5 h      |           | MVP      |             |
| 8   | Écran de recherche avec autocomplétion sur `addresses.json`                       | Recherche | 2 h        | 2, 4      | MVP      |             |
| 9   | Bouton « Ma maison » : GPS → adresse la plus proche                               | Recherche | 1,5 h      | 8         | MVP      |             |
| 10  | 3 adresses suggérées sur l'accueil pour les juges                                 | Recherche | 0,5 h      | 5, 8      | MVP      |             |
| 11  | `api.ts` : requêtes SQL rôle foncier + permis, avec cache React Query             | Fiche     | 2 h        | 4, 6      | MVP      |             |
| 12  | Écran fiche : année, étages, logements, score de risque expliqué                  | Fiche     | 2,5 h      | 11        | MVP      |             |
| 13  | Onglet Historique : ligne du temps des permis + travaux déclarés                  | Fiche     | 2 h        | 11, 17    | MVP      |             |
| 14  | Moteur de règles du plan d'action (risque + permis + année → gestes)              | Fiche     | 2,5 h      | 6         | MVP      |             |
| 15  | Fiches subventions : RénoPlex, Rénoclimat, montants, liens officiels              | Fiche     | 1 h        | 14        | MVP      |             |
| 16  | Onglet Plan d'action : cartes geste avec coût, aide et case « fait »              | Fiche     | 2 h        | 14, 15    | MVP      |             |
| 17  | Stockage local du carnet (adresse « ma maison », travaux, gestes faits)           | Carnet    | 2 h        | 6         | MVP      |             |
| 18  | Formulaire « Ajouter des travaux » : type, date, photo                            | Carnet    | 2,5 h      | 17        | MVP      |             |
| 19  | Badge « déclaré » ou « vérifié par permis » (match type + année)                  | Carnet    | 1,5 h      | 11, 18    | MVP      |             |
| 20  | Écran Mon carnet : ma maison, mes travaux, score de résilience                    | Carnet    | 2 h        | 17        | MVP      |             |
| 21  | Carte Ville : polygones colorés par vulnérabilité                                 | Ville     | 3 h        | 3         | MVP      |             |
| 22  | Détail d'un secteur + liste des secteurs prioritaires                             | Ville     | 2 h        | 21        | MVP      |             |
| 23  | Build APK (EAS) + clé Google Maps, test sur vrai téléphone                        | Partagé   | 2 h        | 21        | MVP      |             |
| 24  | PowerPoint + liste des fonctionnalités (avant 11 h dimanche)                      | Partagé   | 3 h        |           | MVP      |             |
| 25  | Bonus : inspection guidée, alerte pluie, partage PDF du carnet                    | Bonus     | 6 h        | MVP fini  | Bonus    |             |

Répartition suggérée : Données + Recherche (1 à 5, 8 à 10), Fiche (11 à 16), Carnet (17 à 20), Ville + build +
PowerPoint (21 à 24). Les tâches 6 et 7 se font ensemble dans la première heure.

## Jalons

1. **Samedi 15 h** : types et mocks partagés, onglets en place, défi bonus de 14 h intégré au plan.
2. **Samedi 18 h** : JSON du script dans le repo, recherche et fiche branchées sur les vraies données.
3. **Samedi 22 h** : plan d'action, carnet et carte Ville fonctionnels. Premier merge complet sur `main`.
4. **Avant 23 h** (fermeture des portes) : premier APK testé sur un vrai téléphone.
5. **Dimanche 8 h** : bonus, choix du design et polissage.
6. **Dimanche 10 h** : gel du code, APK final, PowerPoint envoyé.
7. **Dimanche 11 h** : fin de la compétition, plus aucun logiciel de dev ouvert.

## Risques techniques et plan B

| Risque                                                         | Plan B                                                                                    |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| L'API de donnees.montreal.ca est lente ou en panne en démo     | Mettre en cache dans le JSON les permis et le rôle des 4 adresses de démo                 |
| Les adresses ne se relient pas entre permis et rôle            | Normalisation unique testée sur 20 adresses réelles, repli sur la recherche par lat/lng   |
| Le JSON des 3 arrondissements est trop lourd                   | Arrondir les coordonnées, garder seulement les scores, ou réduire à 2 arrondissements     |
| Le build APK échoue tard dans la nuit                          | Faire un premier build samedi soir, pas dimanche matin                                   |
| Pas de clé Google Maps pour Android                            | La créer samedi après-midi, ou tester la carte sur iPhone (Apple Maps, sans clé)          |
| Le défi bonus de 14 h demande une grosse fonction              | Le mettre à la place des bonus de la tâche 25                                             |
