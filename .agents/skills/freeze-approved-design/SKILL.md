---
name: freeze-approved-design
description: Enregistrer et figer une direction de design après une approbation humaine explicite dans la conversation courante. Utiliser uniquement après choix humain ; ne jamais laisser le designer s'auto-approuver ni déduire une approbation implicite.
---

# Figer le design approuvé

## Déclenchement

Exiger une approbation humaine explicite et identifiable. Le rôle `visual_designer` ne peut pas décider ce passage.

## Entrées obligatoires

Concept choisi, décision humaine, approbateur, date, portée, réserves et fichiers source du concept.

## Sources autorisées

Message humain courant et artefacts de `artifacts/design/concepts/` uniquement.

## Étapes

1. Vérifier que la décision nomme sans ambiguïté le concept.
2. Copier ou référencer l'artefact figé dans `artifacts/design/approved/`.
3. Inscrire approbateur, date, portée et référence dans `DESIGN.md`.
4. Passer la ligne exacte à `DESIGN_STATUS=APPROVED`.
5. Vérifier qu'aucune réserve ne rend l'implémentation ambiguë.

## Livrables

`DESIGN.md` traçable et artefact approuvé immuable ou clairement versionné.

## Réussite

Le builder peut identifier exactement quoi implémenter et qui l'a approuvé.

## Interdictions

Ne pas approuver par défaut, au nom de l'utilisateur, ni modifier l'application.

## Arrêt

S'arrêter sur toute ambiguïté, absence de preuve humaine ou réserve bloquante ; conserver `PENDING`.
