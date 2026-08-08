# État du projet

Dernière mise à jour : 8 août 2026

## État actuel

- Fondation Qwik Core : conservée.
- Fondation Codex Advanced : structurée sur `work/01-advanced-foundation`.
- Projet client : aucun ; `DESIGN_STATUS=PENDING` est intentionnel.
- Déploiement et MCP : non configurés.

## Ce qui existe réellement

- quatorze agents projet dans `.codex/agents/` ;
- quatorze skills spécialisés dans `.agents/skills/` ;
- documents Advanced `DESIGN.md`, `CONTENT.md`, `SEO.md` et `LAUNCH.md` ;
- arborescence d'artefacts versionnée ;
- recherche web Codex en mode `live` ;
- sandbox `workspace-write`, réseau des commandes désactivé et approbation `on-request` ;
- hook `PreToolUse` testé pour les protections de branche, secrets, fichiers réellement stagés et gate design ;
- CI déclenchée sur les pull requests et les push vers `main` ou `work/**` ;
- skills de gel du design et de préparation de preview limités à l'invocation explicite.

## Limites connues

- les hooks projet doivent être examinés et approuvés avec `/hooks` dans une nouvelle session Codex ;
- les hooks sont des garde-fous, pas une frontière de sécurité absolue ;
- les restrictions fines par chemin des agents écrivains reposent sur leurs instructions ; les rôles strictement read-only utilisent le sandbox `read-only` ;
- les profils de permissions fins sont encore bêta et incompatibles avec la configuration `sandbox_mode` conservée ;
- le réseau persistant des commandes reste désactivé par politique d'environnement ; une élévation ponctuelle reste nécessaire pour les téléchargements ;
- les workflows métier détaillés seront complétés dans les branches suivantes.

## Prochaine action unique

Faire examiner le nouveau commit par la CI et la revue GitHub indépendante ; après validation finale seulement, examiner puis approuver le hook projet via `/hooks` dans une nouvelle session Codex.
