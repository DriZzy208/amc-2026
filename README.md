# AMC 2026

Notre app pour l'**Applets Mobile Challenge** (7e édition, ÉTS, 21-22 novembre 2026): 24h pour faire une app mobile
sur un thème dévoilé au début. L'idée et les features sont dans [`docs/IDEA.md`](docs/IDEA.md).

Stack: **Expo (SDK 58) + React Native + TypeScript**, expo-router pour la navigation, React Query pour les données.
Le repo contient une base (thème, composants UI, navigation, client API) et une feature d'exemple à copier.

## Lancer l'app

Prérequis:

- Node 22+ et git
- L'app **Expo Go** sur ton téléphone (App Store / Play Store)

```bash
git clone https://github.com/DriZzy208/amc-2026.git
cd amc-2026
npm install
npm start
```

Scanne le QR code avec Expo Go (Android) ou l'appareil photo (iPhone). Tu dois voir l'onglet "Exemple".

- Ton téléphone ne trouve pas l'ordi (wifi de l'école, réseau différent)? `npm start -- --tunnel`
- `npm run check`: typecheck + lint
- `npm run format`: formate le code avec Prettier

**Fais tout ça avant samedi**: le wifi de l'ÉTS est lent, il faut que `npm install` soit déjà fait.

## Contribuer

### Comment on se divise le travail

Chaque personne a **une feature** (une partie de l'app), dans son propre dossier `src/features/<feature>/`.
Comme chacun travaille dans son dossier, on évite presque tous les conflits.
Les fichiers partagés (`src/shared/`, les layouts, `package.json`) se touchent le moins possible.

### Le workflow

```bash
git checkout main && git pull
git checkout -b feat/<ta-feature>
```

1. Lance ton agent dans le repo (voir plus bas).
2. Commit souvent, petits commits clairs: `profil: ajoute la liste d'amis`.
3. Avant la PR: `git pull --rebase origin main` puis `npm run check`.
4. Push et ouvre une PR vers `main`. Si tu as touché un fichier hors de ta feature, dis-le dans la PR.
5. Quelqu'un review, on squash merge, et tout le monde `git pull` sur main.

Jamais de push direct sur `main`, jamais de force-push.

### Avec un agent

Le contexte du projet (structure, règles, conventions) est dans [`AGENTS.md`](AGENTS.md). Ton agent le lit tout seul:

| Agent         | Comment                                                                   |
| ------------- | ------------------------------------------------------------------------- |
| Claude Code   | `claude` dans le dossier du repo (lit `CLAUDE.md`, qui pointe vers AGENTS.md) |
| Codex         | `codex` dans le dossier du repo (lit `AGENTS.md`)                         |
| Gemini (web)  | Colle le contenu de `AGENTS.md` au début de la conversation               |

Dis à ton agent sur quelle feature tu travailles, par exemple:

> Je travaille sur la feature `profil` (branche feat/profil). Lis AGENTS.md et docs/IDEA.md. Ne modifie que
> src/features/profil/ et ses routes. Propose-moi un plan avant de coder.

### Ajouter une feature

Copie `src/features/example/` et regarde comment il est branché:

- `src/features/<nom>/`: écrans, composants, `hooks.ts`, `api.ts`, `types.ts`
- `src/app/(tabs)/<nom>.tsx`: si la feature a un onglet (et ajoute-le dans `src/shared/config/tabs.ts`)
- `src/app/<nom>/...`: les autres écrans de la feature (ex. `[id].tsx` pour un détail)

Les règles de code sont dans [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md).

## Structure

```
src/app/          routes (expo-router), fichiers minces qui importent depuis features/
src/features/     une feature par dossier
src/shared/       ui, theme, api, config (partagé par tout le monde)
docs/             IDEA.md (l'app), CONVENTIONS.md, PITCH.md (la présentation)
```
