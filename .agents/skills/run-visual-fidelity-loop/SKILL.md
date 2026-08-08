---
name: run-visual-fidelity-loop
description: Comparer l'implémentation au design approuvé à partir de captures reproductibles, puis faire corriger les écarts par frontend_builder. Utiliser après un lot visuel ; ne pas utiliser sans artefact et viewports comparables.
---

# Boucler sur la fidélité visuelle

## Déclenchement

Faire analyser par `visual_reviewer`, puis confier les corrections au seul `frontend_builder`.

## Entrées obligatoires

Artefact approuvé, captures d'implémentation, viewports, contenu stable et critères de tolérance.

## Sources autorisées

`artifacts/design/approved/`, `artifacts/design/implementation-captures/` et application locale autorisée.

## Étapes

1. Vérifier mêmes viewport, état, contenu et police chargée.
2. Comparer structure, espacement, typographie, couleur, états et responsive.
3. Classer les écarts par impact avec preuve.
4. Faire corriger un lot borné par `frontend_builder`.
5. Recapturer et revalider jusqu'au seuil accepté ou à une décision humaine.

## Livrables

Rapport dans `artifacts/qa/`, captures versionnées et liste des écarts restants.

## Réussite

Aucun écart bloquant ou important ne reste sans acceptation humaine explicite.

## Interdictions

Le reviewer ne corrige pas le code ; ne pas modifier silencieusement le design approuvé pour faire passer la comparaison.

## Arrêt

S'arrêter si les captures ne sont pas comparables ou si une correction exige de changer le design.
