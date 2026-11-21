# L'app : Carnet Maison

<!-- Les agents lisent ce fichier en premier. Détails: docs/PRODUCT.md (produit) et docs/TECH.md (technique). -->

## Thème du hackathon

« Propulser la ville de Montréal, une application à la fois. »

## Le problème

Les fortes pluies inondent des milliers de sous-sols à Montréal (août 2024). La plupart des propriétaires ne savent
ni si leur maison est à risque, ni quoi faire, ni quelles subventions existent. La Ville ne sait pas quels bâtiments
à risque sont déjà protégés.

## L'app en une phrase

Le « Carfax » préventif des bâtiments montréalais : on entre une adresse, on voit l'histoire du bâtiment et son
risque d'inondation, puis un plan d'action concret avec les subventions qui le financent.

## Parcours principal (ce qu'on montre en démo)

1. Toucher « Ma maison » (GPS) ou une adresse suggérée.
2. Fiche bâtiment : année, étages, logements, score de risque pluie/crue, historique des permis.
3. Plan d'action : 3 à 5 gestes (clapet, batardeau, pompe…) avec le montant de la subvention.
4. Ajouter un travail avec une photo dans le carnet : badge « déclaré » ou « vérifié par permis ».
5. Onglet Ville : carte des secteurs vulnérables et des bâtiments à risque sans protection connue.

## Features

| Lot       | Qui | Onglet?          | Résumé                                                       | Fichiers                                                                             |
| --------- | --- | ---------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Données   | ?   | Non              | Script Python, JSON embarqués, normalisation d'adresse       | `scripts/data/`, `assets/data/`, `src/shared/data/`, `src/shared/domain/address.ts`  |
| Recherche | ?   | Oui (Rechercher) | Autocomplétion d'adresse, « Ma maison » par GPS, suggestions | `src/features/recherche/`, `src/app/(tabs)/recherche.tsx`                            |
| Fiche     | ?   | Non (route)      | Fiche, score de risque, historique, plan d'action            | `src/features/batiment/`, `src/app/batiment/`                                        |
| Carnet    | ?   | Oui (Mon carnet) | Ma maison, mes travaux avec photo, score de résilience       | `src/features/carnet/`, `src/app/(tabs)/carnet.tsx`, `src/app/carnet/`               |
| Ville     | ?   | Oui (Ville)      | Carte des secteurs, détail, secteurs prioritaires            | `src/features/ville/`, `src/app/(tabs)/ville.tsx`, `src/app/ville/`                  |

`src/shared/domain/types.ts` est figé : un changement de type passe par une petite PR annoncée à toute l'équipe.
Une feature importe une autre feature seulement par son `index.ts` (`@/features/carnet`, jamais `@/features/carnet/api`).

## Données

- Données ouvertes de Montréal (CC-BY) : permis et rôle foncier en direct via l'API SQL de donnees.montreal.ca,
  adresses + scores de risque + secteurs en JSON embarqués (produits par un script Python).
- `recherche` lit les adresses. `batiment` lit adresses, risque, rôle, permis et le carnet. `carnet` écrit le
  stockage local du téléphone. `ville` lit les secteurs.

## Backend

Aucun. API publique de la Ville + JSON embarqués + stockage local. Pas de compte utilisateur.

## Hors scope (on ne le fait pas en 24h)

- Comptes, synchronisation entre téléphones, vérification des travaux déclarés.
- Tout Montréal : seulement Ahuntsic-Cartierville, Plateau-Mont-Royal et Saint-Léonard pour la démo.
- Design final : fonctionnel d'abord, design choisi une fois le produit fonctionnel.
