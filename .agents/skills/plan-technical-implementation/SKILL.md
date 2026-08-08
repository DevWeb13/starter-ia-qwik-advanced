---
name: plan-technical-implementation
description: Planifier l'implémentation technique d'un site après approbation humaine du design. Utiliser pour transformer les artefacts approuvés en lots, interfaces et contrôles ; ne pas utiliser lorsque DESIGN_STATUS n'est pas APPROVED.
---

# Planifier l'implémentation technique

## Déclenchement

Utiliser `technical_architect` seulement après le design gate.

## Entrées obligatoires

`PROJECT.md`, `QUALITY.md`, `CONTENT.md`, `SEO.md`, `DESIGN_STATUS=APPROVED` et artefact figé.

## Sources autorisées

Documents approuvés, code existant et documentation officielle correspondant aux versions du projet.

## Étapes

1. Vérifier le gate et la cohérence des entrées.
2. Cartographier routes, composants, données, assets et états.
3. Découper en lots petits avec propriétaire unique du code.
4. Identifier risques, décisions, tests et captures attendues.
5. Justifier toute dépendance ou capacité nouvelle avant proposition.

## Livrables

Plan technique dans `artifacts/release/` et décisions factuelles dans les documents de pilotage.

## Réussite

`frontend_builder` peut exécuter le plan sans redécider le design ni élargir le produit.

## Interdictions

Ne pas coder, ajouter de service par réflexe ou contourner une décision humaine ouverte.

## Arrêt

S'arrêter si le statut, l'artefact, le contenu ou une décision structurante manque.
