---
name: prepare-preview-release
description: Préparer une release de preview reviewable après réussite des gates, avec Git et effets externes strictement autorisés. Utiliser avant validation humaine de preview ; ne jamais publier en production, fusionner ou ouvrir une PR implicitement.
---

# Préparer une preview

## Déclenchement

Utiliser `release_manager` avec une branche, un périmètre et une autorisation humaine explicites.

## Entrées obligatoires

Branche autorisée, diff revu, résultats QA verts, SHA attendu, notes et cible de preview si elle est déjà autorisée.

## Sources autorisées

Git local, `STATUS.md`, `LAUNCH.md`, `artifacts/qa/` et plateforme externe explicitement approuvée.

## Étapes

1. Vérifier branche, diff, secrets et contrôles.
2. Préparer notes, checklist et artefacts de release.
3. Créer des commits ciblés seulement si demandé.
4. Pousser uniquement la branche explicitement autorisée si demandé.
5. Préparer ou créer une preview seulement avec autorisation distincte.
6. Attendre la validation humaine de la preview.

## Livrables

`artifacts/release/`, `LAUNCH.md`, commits/SHA et URL de preview uniquement si autorisée.

## Réussite

La preview est traçable et aucune action main, merge ou production n'a eu lieu.

## Interdictions

Pas de force-push, PR implicite, fusion, production, domaine, suppression ou secret.

## Arrêt

S'arrêter sur branche inattendue, contrôles rouges, diff non revu ou autorisation ambiguë.
