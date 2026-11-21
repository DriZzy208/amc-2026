# Marques (white labeling)

Une marque est l'organisation qui offre l'app (par défaut la Ville de Montréal). Elle change l'habillage :
nom de l'app, ville, couleurs de marque, police, icônes, textes, programmes de subvention, centre de la carte
et contact. Les écrans ne changent jamais d'une marque à l'autre. Le code est dans `src/shared/brand/`.

## Choisir la marque

Une seule valeur dans `.env.local` : `EXPO_PUBLIC_BRAND=montreal`. Vide ou inconnue, l'app prend Montréal
(avec un `console.warn` si la valeur est inconnue). Redémarre `npm start` après un changement.

## Ajouter une marque

1. Copier `src/shared/brand/brands/_template.ts` en `src/shared/brand/brands/<ville>.ts`.
2. Remplir les valeurs (tous les `TODO`).
3. Ajouter une ligne dans `src/shared/brand/registry.ts` (import avec l'extension `.ts`, comme `montreal`).
4. Mettre `EXPO_PUBLIC_BRAND=<ville>` dans `.env.local`.

Aucun autre fichier ne change.

## Police et icônes

- Police : `font` nomme une famille par graisse (400, 500, 600, 700). Montréal utilise Space Grotesk ;
  Inter est aussi incluse. Une autre police : ajouter ses fichiers dans `src/shared/brand/fonts.ts`.
- Icônes : `icons.set` vaut `'phosphor'` (Montréal par défaut), `'city'` (icônes de la Ville de Montréal)
  ou `'ionicons'`. Avec Phosphor, `<Icon active />` dessine la version pleine (élément sélectionné).
- Les onglets du bas sont natifs (SF Symbols sur iOS, Material sur Android) : ils ne passent pas par `<Icon />`
  et montrent la version pleine du symbole quand l'onglet est actif (`src/shared/config/tabs.ts`).

## Ce qu'une marque ne change pas

- Les neutres (fond, texte, bordures) et les états (succès, alerte, danger, vérifié) : `src/shared/theme/tokens.ts`.
- L'échelle de risque `risk0`…`risk5` : le risque se lit pareil partout.
- Les espacements, rayons et tailles de texte.
- Les programmes du Québec (Rénoclimat), toujours offerts : la marque ajoute seulement ses programmes locaux.
