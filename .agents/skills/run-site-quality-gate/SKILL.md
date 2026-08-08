---
name: run-site-quality-gate
description: Exécuter le gate qualité, accessibilité, SEO technique et sécurité proportionné au changement. Utiliser avant preview ou après corrections ; ne pas déclarer de réussite sans résultats exacts des contrôles requis.
---

# Exécuter le gate qualité

## Déclenchement

Utiliser `quality_reviewer`, ajouter `security_reviewer` seulement lorsque le risque le justifie, puis rendre les corrections à `frontend_builder`.

## Entrées obligatoires

Diff ciblé, `QUALITY.md`, parcours critique, environnements disponibles et autorisation des commandes globales requises.

## Sources autorisées

Code, tests, artefacts approuvés, sorties des commandes et documentation officielle versionnée.

## Étapes

1. Déterminer les contrôles pertinents sans en retirer d'obligatoire.
2. Exécuter format, lint, typecheck, unit, build et e2e selon l'autorisation.
3. Vérifier clavier, 320 px, reduced motion, métadonnées et absence de secret.
4. Classer les défauts avec reproduction et preuve.
5. Rejouer les contrôles touchés après correction.

## Livrables

Rapport dans `artifacts/qa/` avec commandes, codes de sortie, défauts et contrôles non exécutés.

## Réussite

Tous les contrôles obligatoires sont verts et aucun défaut bloquant ou important connu ne reste.

## Interdictions

Ne pas corriger depuis un reviewer, masquer un échec, affaiblir un test ou annoncer un contrôle non exécuté.

## Arrêt

S'arrêter si une autorisation, dépendance, navigateur ou environnement manque et consigner précisément la limite.
