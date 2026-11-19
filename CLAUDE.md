@AGENTS.md

## Claude Code

- Un hook `PreToolUse` (`scripts/hooks/claude-scope-guard.mjs`) refuse les écritures hors de ta feature.
  Si tu es bloqué, c'est voulu: écris le besoin dans `REQUESTS.md`, ne cherche pas un autre chemin (Bash, sed, etc.).
- Utilise le mode plan pour commencer une feature.
