import { scopeLines } from './scope.mjs';

export function agentPrompt(name, { branch, focus } = {}) {
  const scope = scopeLines(name)
    .map((l) => `  - ${l}`)
    .join('\n');

  return `Tu travailles sur la feature "${name}" de notre app Expo (hackathon AMC, 24h).
Branche: ${branch ?? `feat/${name}`}

Avant de coder, lis dans l'ordre:
  1. AGENTS.md (règles du repo)
  2. docs/IDEA.md (l'app au complet)
  3. src/features/${name}/FEATURE.md (ta feature)
  4. src/features/example/ (le pattern à suivre)
${focus ? `\nTon focus précis dans cette feature: ${focus}\nUne autre personne travaille peut-être sur le reste de la feature en parallèle, ne touche pas à ses fichiers.\n` : ''}
Tu peux modifier UNIQUEMENT:
${scope}

Tout le reste est en lecture seule (src/shared, package.json, config, autres features).
Si tu as besoin de quelque chose ailleurs, ne le fais pas: ajoute une ligne dans
src/features/${name}/REQUESTS.md et contourne localement en attendant.
Pas de nouvelle dépendance npm.

Commence par me proposer un plan court (fichiers que tu vas créer, en quelques lignes), attends mon go.
Avant de dire que c'est fini: npm run check doit passer.`;
}
