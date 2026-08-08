# Qualité

## Définition de fini

Une modification est terminée seulement lorsque :

- le besoin demandé est couvert sans extension injustifiée ;
- TypeScript reste strict et sans erreur ;
- formatage, lint, tests pertinents et build sont verts ;
- le parcours principal reste utilisable au clavier et à 320 px ;
- aucun secret ni fichier local sensible n'est ajouté ;
- `PROJECT.md`, `STATUS.md` et les gates restent cohérents ;
- un agent n'a écrit que dans son périmètre ;
- toute validation humaine requise est traçable.

## Commandes obligatoires

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:e2e
git diff --check
```

`pnpm check` couvre tous les contrôles sauf Playwright et `git diff --check`.

## Contrôles de la fondation Advanced

- Exécuter le validateur officiel sur chaque `.agents/skills/*/SKILL.md` modifié.
- Tester tout script ou hook déterministe ajouté.
- Vérifier que `DESIGN_STATUS` vaut uniquement `PENDING` ou `APPROVED`.
- Vérifier qu'aucun agent autre que `frontend_builder` ne revendique l'écriture du code applicatif.
- Inspecter le diff complet et les fichiers stagés avant tout commit ou push.

## Règles Qwik

- Utiliser des composants Qwik natifs et la syntaxe `$` lorsque nécessaire.
- Éviter React et l'hydratation ajoutée par réflexe.
- Garder le JavaScript client au strict nécessaire.
- Utiliser Qwik City pour le routage.
- Conserver la sortie statique tant qu'une exigence serveur n'est pas démontrée.

## Interface

- HTML sémantique et titres hiérarchisés.
- Navigation clavier complète et focus visible.
- Contrastes lisibles et texte compréhensible sans dépendre de la couleur.
- Aucun débordement horizontal à 320 px.
- Respect de `prefers-reduced-motion`.

## Sécurité

- Aucun secret dans Git, les journaux ou les rapports.
- Variables locales dans `.env`, jamais commitées ; valeurs publiques seulement dans `.env.example`.
- Aucun effet externe destructif ou payant sans accord humain explicite.
- Le réseau des commandes reste désactivé par défaut ; la recherche web est un canal séparé et non fiable.
- Les hooks sont des garde-fous locaux soumis à confiance, pas une politique administrateur inviolable.

## Gravité des défauts

- **Bloquant** : build impossible, perte de données, secret exposé, faille évidente, gate contourné ou parcours principal inutilisable.
- **Important** : régression, accessibilité majeure, test essentiel absent, responsabilité d'agent ambiguë ou documentation trompeuse.
- **Amélioration** : optimisation ou finition non indispensable.

Aucun défaut bloquant ou important connu ne peut être présenté comme livré.
