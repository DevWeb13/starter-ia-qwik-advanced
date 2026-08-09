# État du projet

Dernière mise à jour : 9 août 2026

## État actuel

- Fondation Qwik Core : conservée.
- Branche 1 `work/01-advanced-foundation` : terminée et fusionnée dans `main` via la PR #1.
- Commit de fusion : `f01704f5d6ec1a08b1685b840b40f2916a153e88`.
- CI de la PR #1 : verte.
- Hook projet : audité, corrigé puis approuvé manuellement ; il est actuellement `Trusted` pour son contenu approuvé.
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
- skills de gel du design et de préparation de preview limités à l'invocation explicite ;
- convention durable : `STATUS.md` est le relais vivant de l'état opérationnel et doit être à jour à la fin de chaque mission qui change cet état.

## Limites connues

- les hooks sont des garde-fous, pas une frontière de sécurité absolue ;
- si le contenu du hook change, sa confiance doit être réexaminée et approuvée de nouveau ;
- les restrictions fines par chemin des agents écrivains reposent sur leurs instructions ; les rôles strictement read-only utilisent le sandbox `read-only` ;
- les profils de permissions fins sont encore bêta et incompatibles avec la configuration `sandbox_mode` conservée ;
- le réseau persistant des commandes reste désactivé par politique d'environnement ; une élévation ponctuelle reste nécessaire pour les téléchargements ;
- le véritable pipeline de conception visuelle n'est pas encore construit : références, UX, concepts et maquettes desktop/mobile doivent être développés dans la branche 2 ;
- aucun frontend client ne doit être développé tant que ce pipeline n'a pas prouvé qu'il peut produire un design humainement approuvé.

## Prochaine action unique

Créer `work/02-design-pipeline` depuis `main` et construire le pipeline pré-développement : recherche métier → SEO/conversion → analyse de références visuelles → architecture UX → designer IA → vraies maquettes desktop/mobile → validation humaine du design.

Cette branche doit s'arrêter avant tout développement de site client.
