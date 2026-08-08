---
name: analyze-design-reference
description: Analyser une ou plusieurs références visuelles autorisées comme sources de vérité concrètes pour une adaptation structurelle fidèle. Utiliser lorsqu'une URL, capture ou référence doit contraindre le design sans reproduire son identité propre.
---

# Analyser une référence design

## Déclenchement

Utiliser `reference_design_analyst` pour une analyse bornée qui prépare une adaptation structurelle fidèle, indépendamment des écritures applicatives.

## Entrées obligatoires

Références accessibles, objectif d'analyse, audience, contraintes de marque et éléments à ignorer.

## Sources autorisées

Fichiers fournis, URLs nommées et documentation publique associée. Respecter droits, provenance et confidentialité.

## Étapes

1. Identifier provenance, contexte, viewport et limites.
2. Relever précisément grille, proportions, hiérarchie, rythme des espacements, organisation des sections, ratios d'images, interactions, responsive et niveau de finition.
3. Traduire ces observations en contraintes structurelles vérifiables, suffisamment concrètes pour éviter qu'une nouvelle direction artistique soit inventée sans raison.
4. Séparer cette structure transférable de l'identité propre : logo, marque, textes propriétaires, assets sans droit et code source propriétaire.
5. Comparer les références selon des critères communs et signaler toute fidélité qui créerait une confusion avec l'original.

## Livrables

Rapport sourcé dans `artifacts/design/references/`, avec contraintes structurelles, éléments interdits, risques et inconnues.

## Réussite

Le rapport permet une forte inspiration structurelle, traçable et vérifiable, sans reproduire l'identité propre de la référence.

## Interdictions

Ne pas copier logo, marque, textes propriétaires, photographies ou illustrations sans droit, ni code source propriétaire. Ne pas produire d'imitation destinée à faire croire au site original ni de clone pixel-perfect d'une identité distinctive créant une confusion. Ne pas modifier `DESIGN.md` ou l'application.

## Arrêt

S'arrêter si la référence manque, n'est pas accessible, si les droits d'usage sont ambigus ou si la fidélité demandée impose une copie interdite ou trompeuse.
