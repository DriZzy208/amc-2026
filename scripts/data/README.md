# Script de données

Produit les JSON embarqués dans l'app à partir des données ouvertes de Montréal (licence CC-BY, citer « Ville de
Montréal »). Il tourne une seule fois sur un ordi de l'équipe, jamais dans l'app.

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r scripts/data/requirements.txt
python scripts/data/build_data.py
```

## Étapes (voir `docs/TECH.md`)

1. Télécharger les adresses ponctuelles, la vulnérabilité 2025 (SHP C5), les cuvettes 2021 et les interventions
   des pompiers dans `scripts/data/.cache/`.
2. Garder Ahuntsic-Cartierville, Plateau-Mont-Royal et Saint-Léonard.
3. Jointure spatiale adresse → carré de 25 m : `rain` (Pluie_c5), `flood` (Crue_c5), `basin` (dans une cuvette).
4. Normaliser chaque adresse en clé `numero|rue` avec `normalize_street()`, identique à
   `src/shared/domain/address.ts` (mêmes exemples de test dans les deux fichiers).
5. Agréger par secteur : bâtiments à risque, bâtiments protégés (permis clapet), inondations des pompiers.
6. Écrire les sorties.

## Sorties (le contrat avec l'app)

| Fichier                     | Format                                                         | Lu par                          |
| --------------------------- | -------------------------------------------------------------- | ------------------------------- |
| `assets/data/addresses.json` | `AddressRecord[]` (`src/shared/domain/types.ts`)               | `src/shared/data/addresses.ts`  |
| `assets/data/sectors.json`   | `SectorRecord[]` = `Sector` + `polygon` (`src/shared/data/types.ts`) | `src/shared/data/sectors.ts` |

Les JSON contiennent les vraies données : 49 151 adresses des 3 arrondissements (environ 9 Mo) et 14 secteurs, un
par quartier de référence (`qr-xx`, mêmes ids que `src/features/ville/data/quartiers.json`). Un tableau vide fait
revenir l'app aux fixtures.

Les téléchargements et les réponses de l'API SQL sont gardés dans `.cache/` : supprimer un fichier le refait. Garder
le venv hors du dépôt (ESLint lit tout le dossier).

## Vérifier les données

```bash
npm run test:data
```

Passe toutes les adresses de l'île dans le vrai code de l'app (score, contexte, plan d'action, subventions,
secteurs, chaque marque de `src/shared/brand/registry.ts`) et sort avec 1 si une règle échoue. Les
avertissements (`!`) ne bloquent pas. À relancer après chaque script de ce dossier.
