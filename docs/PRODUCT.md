# Carnet Maison : description produit

Version du 21 novembre 2026. Copie de travail du doc partagé : https://claude.ai/artifact/PsEuxy5mmZtnphCu7uSi9Q

## Vision et mission

Carnet Maison est le « Carfax » préventif des bâtiments montréalais : on entre une adresse, on voit l'histoire du
bâtiment et son risque d'inondation, puis on reçoit un plan d'action concret avec les subventions qui le financent.

- **Problème** : les fortes pluies inondent des milliers de sous-sols à Montréal, et la plupart des propriétaires ne
  savent ni si leur maison est à risque ni quoi faire.
- **Promesse** : prévenir plutôt que juger. Le carnet valorise l'entretien au lieu de pointer les mauvais bâtiments.
- **Lien au thème** : chaque propriétaire qui installe un clapet ou un batardeau rend la ville plus résiliente,
  « une maison à la fois ».
- **Différence** : aucune app de la Ville ne relie permis, rôle foncier, vulnérabilité climatique et subventions pour
  une adresse.
- **Slogan** [À confirmer] : « Connais ta maison. Protège-la. »

## Utilisateurs

| Utilisateur                      | Ce qu'il veut                                                  | Ce que l'app lui donne                                           |
| -------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------- |
| Propriétaire (plex, maison)      | Savoir si sa maison est à risque et quoi faire, sans se ruiner | Score de risque, plan d'action, subventions, carnet de travaux    |
| Acheteur ou locataire            | Savoir dans quoi il s'embarque avant de signer                 | Historique des permis, âge, risque, travaux déclarés ou vérifiés |
| Ville (prévention, habitation)   | Savoir où cibler la prévention et les subventions              | Carte agrégée par secteur, secteurs à risque peu équipés          |

Persona démo [À confirmer] : Sophie, propriétaire d'un duplex de 1925 à Ahuntsic, dont le voisin a eu son sous-sol
inondé en août 2024.

## Fonctionnalités

Le MVP tient en 6 fonctions. Les bonus ne s'ajoutent que si le MVP marche sur un vrai téléphone.

| #   | Fonction                                                                                                   | Côté         | Utilise le téléphone | Priorité   |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------ | -------------------- | ---------- |
| 1   | Recherche d'adresse avec autocomplétion, ou « Ma maison » par GPS                                          | Citoyen      | GPS                  | MVP        |
| 2   | Fiche bâtiment : année de construction, étages, logements, historique des permis en ligne du temps         | Citoyen      |                      | MVP        |
| 3   | Score de risque : pluies abondantes (0 à 5), crue, cuvette, expliqué en mots simples                       | Citoyen      |                      | MVP        |
| 4   | Plan d'action personnalisé : 3 à 5 gestes selon le risque et les permis, chacun avec sa subvention         | Citoyen      |                      | MVP        |
| 5   | Carnet du propriétaire : ajouter ses travaux avec photo et date, badge « déclaré » ou « vérifié par permis » | Propriétaire | Caméra               | MVP        |
| 6   | Carte de la Ville : secteurs colorés par vulnérabilité, bâtiments à risque sans protection déclarée        | Ville        | Carte                | MVP        |
| 7   | Inspection guidée : checklist au sous-sol qui ajuste le score                                              | Propriétaire | Caméra               | Bonus fort |
| 8   | Alerte pluie : notification quand une forte pluie est prévue, avec les 3 gestes à faire maintenant         | Citoyen      | Notifications        | Bonus      |
| 9   | Partage du carnet en PDF ou lien pour un acheteur ou un locataire                                          | Propriétaire | Partage              | Bonus      |
| 10  | Progression des gestes calculée depuis les travaux enregistrés dans le carnet                              | Propriétaire |                      | Bonus      |

Règles du plan d'action (exemples) :

- Score pluie ≥ 3 et aucun permis « clapet » → installer un clapet antiretour, jusqu'à 700 $ (Rénoclimat) ou via RénoPlex.
- Bâtiment dans une cuvette ou entrée de garage en contre-pente → batardeau amovible, jusqu'à 800 $.
- Sous-sol aménagé et score ≥ 4 → pompe submersible avec batterie, jusqu'à 1 000 $.
- Zone inondable (crue) → diagnostic de résilience, puis parcours accompagné jusqu'à 35 000 $.
- Bâtiment d'avant 1950 [À confirmer] → vérifier le drain français et les fondations.

## Parcours utilisateurs

**Parcours A : citoyen qui vérifie une adresse** (le cœur de l'app)

1. Accueil : barre de recherche + bouton « Ma maison » (GPS).
2. Fiche bâtiment : année, étages, logements, puis le score de risque en grand (couleur + mot : « Élevé »).
3. Onglet Historique : ligne du temps des permis (ex. 2006 fondation, 2008 fenêtres) et travaux déclarés.
4. Onglet Plan d'action : 3 à 5 cartes informatives avec coût estimé, subvention et lien officiel. Aucune case à cocher, quelle que soit l'adresse.

**Parcours B : propriétaire qui complète son carnet**

1. Sur sa fiche, bouton « C'est ma maison », sans compte : le carnet est stocké sur le téléphone.
2. Dans « Suggestion de travaux », sélectionner les travaux accomplis avec les sélecteurs ronds.
3. Le travail apparaît dans l'historique avec le badge « déclaré ». Les gestes de cette maison sont affichés directement dans Mon carnet et deviennent réalisés après l'enregistrement d'un travail correspondant.
4. Bonus : inspection guidée au sous-sol, une question et une photo par étape.

### Suivi des gestes dans le carnet

- Seule la maison actuellement sélectionnée possède un suivi personnel. Consulter une autre adresse ne permet aucune validation.
- Clapet, batardeau et pompe sont reconnus par le type du travail, y compris les travaux déjà enregistrés.
- Pour le drain et le diagnostic, sélectionner explicitement « Inspection du drain français » ou « Diagnostic de résilience ». Un ancien travail générique « Drain français » ou « Autre » ne suffit pas, même si sa note contient ces mots.
- Les gestes réalisés restent dans le suivi. Supprimer le dernier travail correspondant remet le geste à faire. Aucun statut indépendant n'est écrit.
- Dans Mon carnet uniquement, « Suggestion de travaux » affiche chaque titre et un sélecteur rond à droite. Le sélectionner enregistre le travail correspondant à la date du jour, sans photo ni note. Le désélectionner supprime tous les travaux qui valident ce geste, y compris ceux ajoutés par l'ancien formulaire, et leurs photos locales appartenant au carnet. La fiche publique reste informative. La section « Mes travaux » et le formulaire d'ajout sont supprimés ; les données existantes restent conservées et disponibles dans l'historique de la fiche.
- La carte « Travaux accomplis » affiche une barre de progression et la fraction « x / y travaux accomplis ».
- Les anciennes coches manuelles sont ignorées et un message l'explique. Les travaux et photos existants sont conservés.
- La progression compte les gestes réalisés parmi ceux applicables selon les risques, le bâtiment et les permis disponibles. Elle reste stable lors de l'ajout d'un travail, mais peut évoluer si les données municipales changent.
- Un permis clapet exclut déjà cette recommandation et ne crée pas de travail personnel. Le badge « Vérifié par permis » reste indépendant du suivi.
- Sans geste applicable, la barre reste vide (0 / 0) et son libellé accessible précise qu'aucun travail n'est suggéré selon les données disponibles. La progression n'est pas une garantie de protection.
- En cas d'indisponibilité du plan, un état d'erreur permet de réessayer. Le changement de maison conserve la procédure de confirmation et de suppression des anciennes données.

**Parcours C : Ville qui cible la prévention**

1. Onglet Ville : carte de Montréal colorée par vulnérabilité aux pluies.
2. Toucher un secteur : nombre de bâtiments à risque, part avec un clapet connu (permis ou déclaré), interventions
   des pompiers pour inondation.
3. Liste des secteurs prioritaires pour une campagne de subventions.

## Démo de 5 minutes pour les juges

Les juges testent seuls, donc l'app doit se comprendre sans nous : un écran d'accueil avec 3 adresses suggérées.

| Minute | Ce que le juge fait                              | Ce qu'il doit retenir                                                  |
| ------ | ------------------------------------------------ | ---------------------------------------------------------------------- |
| 0–1    | Touche « Ma maison » ou une adresse suggérée     | En 2 secondes, je vois l'histoire et le risque de n'importe quel bâtiment |
| 1–2    | Ouvre le Plan d'action                           | Ce n'est pas un jugement, ce sont des gestes concrets et financés      |
| 2–3    | Ajoute un travail avec une photo                 | Le propriétaire enrichit le carnet, le score monte                     |
| 3–4    | Compare avec une 2e adresse contrastée           | Les données sont réelles et différentes partout                        |
| 4–5    | Ouvre l'onglet Ville                             | La Ville voit où cibler ses subventions (pour le directeur TI)          |

Adresses à préparer [À confirmer, à choisir avec les vraies données] :

- Un vieux plex dans un secteur à risque pluie élevé, sans permis clapet (le cas fort).
- Une maison récente en secteur à faible risque (le contraste).
- Un bâtiment riche en permis, ex. 3767 rue de Mentana (6 permis de 2006 à 2016).
- Une maison en zone inondable de rivière, ex. Ahuntsic (crue).

## Données utilisées et limites

Toutes les sources sont sur donnees.montreal.ca sous licence CC-BY (citer « Ville de Montréal »), vérifiées le
21 novembre 2026.

| Source                                                                                                                        | Ce qu'on en tire                                      | Mise à jour | Limite                                    |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------- | ----------------------------------------- |
| [Permis de construction](https://donnees.montreal.ca/dataset/permis-construction)                                             | Historique des travaux depuis 1990 (564 000 permis)   | Hebdo       | Relié par adresse texte, pas de matricule |
| [Unités d'évaluation foncière](https://donnees.montreal.ca/dataset/unites-evaluation-fonciere)                                | Année, étages, logements, usage                       | Hebdo       | Adresses écrites autrement que les permis |
| [Adresses ponctuelles](https://donnees.montreal.ca/dataset/adresses-ponctuelles)                                              | Autocomplétion et position GPS                        | Irrégulière | Aucune                                    |
| [Vulnérabilité aux changements climatiques 2025](https://donnees.montreal.ca/dataset/vulnerabilite-changements-climatiques)   | Score pluies et crues par carré de 25 m               | Au besoin   | Gros fichier à prétraiter                 |
| [Cuvettes de rétention](https://donnees.montreal.ca/dataset/cuvettes-retention-eau-ruissellement)                             | Bâtiment dans un creux où l'eau s'accumule            | 2021        | Gros fichier, bonus                       |
| [Interventions des pompiers](https://donnees.montreal.ca/dataset/interventions-service-securite-incendie-montreal)             | Inondations passées par secteur (carte Ville)         | Quotidienne | Position approximative                    |

Subventions du plan d'action :
[RénoPlex](https://montreal.ca/communiques-de-presse/loger-la-ville-de-montreal-bonifie-son-programme-renoplex-pour-aider-les-proprietaires-adapter-leur)
(Ville, 1 à 5 logements, 10,3 M$ en 2026) et
[Rénoclimat Adaptation](https://www.quebec.ca/habitation-territoire/chauffage-consommation-energie/aide-financiere-renovation-ecoenergetique/renoclimat/nouveautes-adaptation-inondations)
(Québec, depuis le 1er octobre 2026 : clapet jusqu'à 700 $, pompe 1 000 $, batardeau 800 $, zone inondable jusqu'à 35 000 $).

Limites à dire franchement au pitch : le score est une estimation par secteur et non une inspection, et les travaux
déclarés ne sont pas vérifiés sauf s'ils correspondent à un permis.

## Décisions (21 novembre)

- Pas de compte utilisateur : consultation ouverte à tous, carnet stocké sur le téléphone.
- Couverture : Ahuntsic-Cartierville, Plateau-Mont-Royal et Saint-Léonard prétraités pour la démo, puis on étend.
- Inspection guidée : bonus, seulement si on a le temps.
- Côté Ville : un onglet dans la même app.
- Design : pas de style pour l'instant. Fonctionnel avec des composants natifs classiques et une bibliothèque sans
  design. On choisit le design une fois le produit fonctionnel.

À décider : qui fait quoi dans l'équipe de 4, et l'impact du défi bonus de 14 h.
