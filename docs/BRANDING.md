# Marques (white labeling)

Une marque est l'organisation qui offre l'app (par défaut la Ville de Montréal). Elle change l'habillage :
nom de l'app, ville, couleurs de marque, police, icônes, textes, programmes de subvention, centre de la carte
et contact. Les écrans ne changent jamais d'une marque à l'autre. Le code est dans `src/shared/brand/`.

## Les marques

| Marque | Couleur principale | Police | Icônes | Source des couleurs |
| --- | --- | --- | --- | --- |
| `montreal` (défaut) | vert #097D6C | Space Grotesk | Phosphor | feuille de style de montreal.ca |
| `laval` | magenta #A81B8D, bleu #0054A6 en accent | Inter (Graphik est propriétaire) | Ionicons | guide de normes signalétiques de Laval (2025) : bleu Pantone 2728 C et magenta Pantone 248 C du logo |
| `longueuil` | bleu #003DA7 | Montserrat (proche de Gotham, permise par le guide) | Material | guide des normes graphiques de Longueuil (2023) : bleu Pantone 293 |
| `quebec` | or #8A6100 | Lora | Feather | or du drapeau de la Ville. Son bleu (Pantone 661) était trop proche de celui de Longueuil |

Laval, Longueuil et Québec ont toutes un logo bleu. Pour que la différence se voie en démo, Laval prend
le magenta de son logo et Québec l'or de son drapeau. Aucune marque n'utilise le logo, le drapeau ou les
armoiries d'une ville. Les données restent celles de l'île de Montréal : seul l'habillage change.

## Choisir la marque

Une seule valeur dans `.env.local` : `EXPO_PUBLIC_BRAND=laval` (ou `montreal`, `longueuil`, `quebec`).
Vide ou inconnue, l'app prend Montréal (avec un `console.warn` si la valeur est inconnue). Redémarre
`npm start` après un changement. C'est la marque du build (APK/IPA) et du nom sous l'icône.

## Changer de marque en direct (démo)

Un appui long (près d'une seconde) sur le logo de l'écran d'accueil ouvre l'écran caché **Marque**
(`/marque`, `src/features/marque/`). Toucher une ville change toute l'app tout de suite : couleurs,
police et icônes. Le choix reste sur le téléphone, même après un redémarrage, jusqu'au bouton
« Revenir à … », qui remet la marque de `EXPO_PUBLIC_BRAND`.

Comment ça marche (`src/shared/brand/index.ts`) :

- `useBrand()` et `useTheme()` s'abonnent à la marque active et redessinent les composants au changement.
- L'objet `brand` (pour le code hors React) et `palette` sont mis à jour sur place.
- Les onglets sont remontés au changement (clé = marque), pour les valeurs lues hors React (carte Ville).
- Toutes les polices des marques sont chargées au démarrage.

## Ajouter une marque

1. Copier `src/shared/brand/brands/_template.ts` en `src/shared/brand/brands/<ville>.ts`.
2. Remplir les valeurs (tous les `TODO`).
3. Ajouter une ligne dans `src/shared/brand/registry.ts` (import avec l'extension `.ts`, comme `montreal`).
4. Mettre `EXPO_PUBLIC_BRAND=<ville>` dans `.env.local`.

Aucun autre fichier ne change.

## Police et icônes

- Police : `font` nomme une famille par graisse (400, 500, 600, 700). Space Grotesk, Inter, Montserrat
  et Lora sont incluses. Une autre police : ajouter ses fichiers dans `src/shared/brand/fonts.ts`.
- Icônes : `icons.set` vaut `'phosphor'` (Montréal par défaut), `'ionicons'`, `'material'`, `'feather'`
  ou `'city'` (icônes de la Ville de Montréal). Avec Phosphor, Ionicons et Material, `<Icon active />`
  dessine la version pleine (élément sélectionné). Les glyphes Material et Feather sont dans
  `src/shared/ui/icons/vectorSets.ts`.
- Les onglets du bas sont natifs (SF Symbols sur iOS, Material sur Android) : ils ne passent pas par `<Icon />`
  et montrent la version pleine du symbole quand l'onglet est actif (`src/shared/config/tabs.ts`).

## Ce qu'une marque ne change pas

- Les neutres (fond, texte, bordures) et les états (succès, alerte, danger, vérifié) : `src/shared/theme/tokens.ts`.
- L'échelle de risque `risk0`…`risk5` : le risque se lit pareil partout.
- Les espacements, rayons et tailles de texte.
- Les programmes du Québec (Rénoclimat), toujours offerts : la marque ajoute seulement ses programmes locaux.
