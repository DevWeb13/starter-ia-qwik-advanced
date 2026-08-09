# Consignes permanentes pour Codex

## Références

Avant toute modification, lire dans cet ordre :

1. `PROJECT.md` ;
2. `STATUS.md` ;
3. `QUALITY.md` ;
4. le brief ou le prompt courant.

Pour initialiser un futur site client, utiliser le skill `initialize-site-project`. La fondation Advanced décrite par `PROJECT.md` est déjà initialisée et ne doit jamais être remplacée par un faux projet client sans brief explicite.

## `STATUS.md` — relais vivant

- `PROJECT.md` décrit le contexte durable ; `STATUS.md` décrit l'état opérationnel courant.
- Pour toute mission qui modifie le dépôt, vérifier `STATUS.md` avant de terminer et le mettre à jour si l'état réel, les validations, les limites connues ou la prochaine action ont changé.
- Une étape majeure n'est terminée que lorsque `STATUS.md` décrit l'état **après** cette étape et la prochaine action réelle.
- Ne jamais reporter cette mise à jour au début de la branche, mission ou conversation suivante.
- Garder `STATUS.md` court et actuel : Git, les commits et les pull requests portent l'historique détaillé.
- Ne pas modifier `STATUS.md` par simple bruit si aucun fait opérationnel n'a changé.

## Travail et Git

- Ne jamais modifier directement `main` ou `master` ; utiliser une branche dédiée.
- Préserver les changements utilisateur hors périmètre.
- Un seul agent écrit dans un même périmètre à la fois.
- `frontend_builder` est l'unique propriétaire possible du code applicatif.
- Ne jamais pousser, publier, déployer, fusionner ou supprimer sans autorisation humaine explicite.
- Ne jamais lire, afficher, transmettre ou committer un secret.
- Stager des fichiers explicites ; ne pas utiliser `git add .` ou `git add -A`.

## Design gate

- Toute implémentation visuelle exige la ligne exacte `DESIGN_STATUS=APPROVED` dans `DESIGN.md`.
- `APPROVED` résulte uniquement d'une validation humaine explicite.
- `visual_designer` ne peut jamais approuver son propre travail.
- Une modification substantielle de la direction approuvée remet le statut à `PENDING`.

## Orchestration

- N'activer que les agents nécessaires à la mission.
- Réserver la parallélisation aux travaux indépendants, surtout en lecture : recherche métier, SEO/contenu et références design.
- Enchaîner ensuite : UX → design → validation humaine → architecture → développement.
- Après développement, les revues visuelle, qualité, SEO et sécurité peuvent être indépendantes ; `frontend_builder` applique ensuite les corrections.
- Préparer la preview, la validation humaine, le marketing puis la mesure dans cet ordre.
- Ne jamais faire modifier simultanément les mêmes fichiers applicatifs par plusieurs agents.

## Périmètres

Les fichiers `.codex/agents/*.toml` définissent les entrées, sorties, écritures autorisées et limites de chaque rôle. Les agents read-only utilisent `sandbox_mode = "read-only"`. Les autres restent bornés à leurs livrables documentaires ou artefacts ; seul `frontend_builder` touche à l'application.

## Proportionnalité

- Réaliser la plus petite modification complète répondant au besoin.
- Ne pas ajouter dépendance, service distant, authentification, base de données, MCP ou abstraction sans justification vérifiable.
- Pour Supabase ou une base de données, produire uniquement des scripts SQL et ne jamais les exécuter.
- Poser une question uniquement lorsqu'une décision importante ne peut pas être prise sans invention.

## Contrôles

Après une modification applicative, exécuter les commandes pertinentes parmi :

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:e2e
```

Toujours vérifier aussi :

```sh
git diff --check
git status --short
```

Ne jamais annoncer une réussite sans preuve. Indiquer clairement tout contrôle non exécuté.

## Rapport final

Résumer les fichiers modifiés, décisions et hypothèses, contrôles exacts, limites restantes, action humaine nécessaire, branche et commits. Confirmer que `STATUS.md` reflète l'état final de la mission. Confirmer séparément l'absence de PR, fusion et production.
