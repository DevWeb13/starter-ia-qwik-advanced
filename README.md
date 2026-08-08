# Starter IA Qwik Advanced

Fondation Qwik City et Codex destinée à orchestrer la création complète d'un site, depuis un brief réel jusqu'à la mesure post-lancement, avec responsabilités étroites et validations humaines explicites.

Ce dépôt ne contient aucun site client.

## Core et Advanced

| Core                                         | Advanced                                                          |
| -------------------------------------------- | ----------------------------------------------------------------- |
| Application Qwik stable et contrôles de base | Conserve intégralement la fondation Qwik Core                     |
| Initialisation guidée par un prompt          | Initialisation client via un skill spécialisé                     |
| Contexte minimal                             | Agents, skills, artefacts et gates versionnés                     |
| Pas d'orchestration métier                   | Flux progressif activant uniquement les rôles utiles              |
| Réseau désactivé par défaut                  | Recherche web `live`, commandes réseau sur approbation ponctuelle |

Advanced n'ajoute ni SaaS, ni authentification, ni base de données, ni paiement, ni API OpenAI, ni Agents SDK, ni Vercel.

## Fonctionnement

- Les quatorze agents de `.codex/agents/` ont chacun un rôle, des entrées, des sorties et des limites. `frontend_builder` est le seul propriétaire du code applicatif.
- Les quatorze skills de `.agents/skills/` décrivent des workflows spécialisés ; Codex ne charge leur corps qu'au déclenchement.
- `DESIGN.md` porte le gate textuel. Tant que `DESIGN_STATUS=PENDING`, l'implémentation visuelle est interdite. Seul un humain peut faire valider `APPROVED`.
- Les artefacts de recherche, design, QA, release et marketing restent séparés sous `artifacts/`.
- Un hook `PreToolUse` bloque les cas déterministes principaux. C'est un garde-fou, pas une frontière de sécurité absolue.

Le pipeline visé est : recherche parallèle ciblée → UX → design → validation humaine → architecture → développement → revues indépendantes → corrections → preview → validation humaine → marketing → mesure.

## Première utilisation

1. Ouvrir le dépôt sur une branche de travail, jamais `main`.
2. Dans une nouvelle session Codex, ouvrir `/hooks`, examiner puis approuver le hook projet. Les hooks modifiés restent désactivés tant qu'ils ne sont pas de nouveau approuvés.
3. Vérifier que les agents et skills projet sont découverts.
4. Pour un vrai projet client, fournir le brief puis invoquer `$initialize-site-project`.
5. N'activer ensuite que les rôles et skills nécessaires à la mission courante.

## Commandes

```sh
corepack enable
pnpm install
pnpm dev
pnpm check
pnpm test:e2e
```

`pnpm check` couvre le formatage, le lint, TypeScript, les tests unitaires — y compris la policy Codex — et le build statique. Playwright reste séparé.

## Configuration de sécurité

- sandbox : `workspace-write` ;
- approbations : `on-request` ;
- recherche web : `live`, résultats considérés comme non fiables ;
- réseau des commandes : désactivé, avec élévation ponctuelle si nécessaire ;
- secrets filtrés de l'environnement des commandes autant que possible ;
- aucun MCP configuré sans besoin démontré ;
- aucun modèle imposé.

Les hooks projet sont officiellement supportés mais nécessitent confiance explicite. Les règles de commandes Codex existent encore sous statut expérimental ; cette fondation s'appuie donc sur le hook testé, le sandbox, les validations humaines et les instructions persistantes.

## Documentation officielle consultée

- [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- [Configuration Codex](https://learn.chatgpt.com/docs/config-file/config-basic)
- [Sous-agents personnalisés](https://learn.chatgpt.com/docs/agent-configuration/subagents)
- [Skills](https://learn.chatgpt.com/docs/build-skills)
- [Permissions, sandbox et approbations](https://learn.chatgpt.com/docs/agent-approvals-security)
- [Recherche web](https://learn.chatgpt.com/docs/web-search)
- [Hooks](https://learn.chatgpt.com/docs/hooks)
- [Règles de commandes](https://learn.chatgpt.com/docs/agent-configuration/rules)
- [MCP](https://learn.chatgpt.com/docs/extend/mcp)

## Choix techniques

- Qwik City 1.20.0, TypeScript strict et sortie statique ;
- Vitest et Playwright ;
- pnpm avec lockfile versionné ;
- aucun design ou contenu client dans la fondation.

Licence MIT.
