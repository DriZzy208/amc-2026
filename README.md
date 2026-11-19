# AMC 2026

Notre app pour l'Applets Mobile Challenge (21-22 novembre, ÉTS). Expo + React Native + TypeScript.

## Setup (à faire AVANT samedi, le wifi de l'ÉTS est lent)

Prérequis: Node 22+, git, l'app **Expo Go** sur ton téléphone, et ton agent (Claude Code / Codex) installé et connecté.

```bash
git clone git@github.com:DriZzy208/amc-2026.git
cd amc-2026
npm install          # installe aussi le hook git de scope
npm start            # scanne le QR code avec Expo Go
```

Tu dois voir l'onglet "Exemple" avec deux items. Si ça marche, t'es prêt.

Pas sur le même réseau que ton ordi? `npm start -- --tunnel`.

## Comment on travaille

**1. Discussion (début du hackathon).** On choisit l'idée, on remplit `docs/IDEA.md`, on découpe en features
qui se touchent le moins possible. Une feature = une personne.

**2. Main (Noril).** Pour chaque feature:

```bash
npm run feature:new -- profil --tab "Profil" --sf person.crop.circle --md person
```

Ça crée le dossier, l'écran vide, la route, l'onglet et un `FEATURE.md` à compléter.
On complète les `FEATURE.md`, commit, push. Tout ce qui est partagé (thème, composants, backend) est fait à ce moment-là.

**3. Features.** Chacun part de main:

```bash
npm run feature:start -- profil
```

Ça crée `feat/profil` depuis `origin/main` et affiche le prompt à donner à ton agent
(aussi dans `.agent/PROMPT.md`):

```bash
claude "$(cat .agent/PROMPT.md)"     # Claude Code
codex "$(cat .agent/PROMPT.md)"      # Codex
```

Deuxième agent sur la même feature, dans un dossier séparé pour pas qu'ils se marchent dessus:

```bash
npm run feature:start -- profil --as api --worktree --focus "api.ts et hooks.ts"
```

**Gemini dans le browser** (pas d'accès au repo):

```bash
npm run feature:context -- profil   # génère .agent/context-profil.md (copié dans le presse-papier)
# colle dans Gemini, colle sa réponse dans .agent/response.md
npm run feature:apply -- profil     # écrit les fichiers, refuse ceux hors scope
```

**4. PR.** `npm run sync` puis `npm run check`, push, PR vers main. La CI vérifie le scope, les types et le lint.
Review à la main, squash merge. Tout le monde fait `npm run sync` après un merge.

## La règle du scope

Sur `feat/<feature>`, on modifie seulement `src/features/<feature>/`, `src/app/<feature>/`,
`src/app/(tabs)/<feature>.tsx` et `assets/<feature>/`. Le reste appartient à main.

Besoin d'un truc ailleurs? Une ligne dans `src/features/<feature>/REQUESTS.md`. Noril le fait sur une branche
`core/...`, merge vite, tout le monde sync.

C'est vérifié à 3 endroits: hook Claude Code (bloque l'écriture), hook git pre-commit (bloque le commit, peu importe l'outil),
CI (bloque la PR).

## Scripts

| Commande                        | Quoi                                             |
| ------------------------------- | ------------------------------------------------ |
| `npm start`                     | Serveur Expo                                     |
| `npm run check`                 | typecheck + lint + scope                         |
| `npm run sync`                  | Rebase sur origin/main                           |
| `npm run feature:new -- <nom>`  | (main) Crée une feature                          |
| `npm run feature:start -- <nom>`| Branche + prompt pour l'agent                    |
| `npm run feature:context -- <nom>` | Contexte à coller dans un agent web           |
| `npm run feature:apply -- <nom>`| Applique la réponse de l'agent web               |

## Structure

```
src/app/          routes (expo-router), minces
src/features/     une feature par dossier, tout son code dedans
src/shared/       ui, theme, api, config (géré par main)
docs/             IDEA.md (l'app), CONVENTIONS.md, PITCH.md
scripts/          outils de workflow
```

Détails pour les agents (et les humains): [AGENTS.md](AGENTS.md).
