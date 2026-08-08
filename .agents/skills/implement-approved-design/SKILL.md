---
name: implement-approved-design
description: Implémenter dans Qwik un design humainement approuvé selon le plan technique. Utiliser uniquement avec DESIGN_STATUS=APPROVED, un artefact figé et frontend_builder comme propriétaire unique du code ; sinon s'arrêter.
---

# Implémenter le design approuvé

## Déclenchement

Réserver ce skill à `frontend_builder` et à une mission d'implémentation bornée.

## Entrées obligatoires

Ligne exacte `DESIGN_STATUS=APPROVED`, preuve d'approbation, artefact figé, contenu, plan technique et critères qualité.

## Sources autorisées

Artefacts approuvés, code du dépôt et documentation officielle des dépendances déjà présentes.

## Étapes

1. Vérifier le gate avant toute écriture applicative.
2. Confirmer qu'aucun autre agent ne modifie le code.
3. Implémenter le plus petit lot complet sans redessiner.
4. Ajouter les tests pertinents et respecter accessibilité, mobile et reduced motion.
5. Produire des captures comparables dans `artifacts/design/implementation-captures/`.
6. Exécuter les contrôles autorisés et mettre `STATUS.md` à jour factuellement.

## Livrables

Code Qwik ciblé, tests, captures et résultats exacts des contrôles.

## Réussite

Le lot correspond à l'artefact approuvé et ne contient aucune décision visuelle implicite nouvelle.

## Interdictions

Ne pas travailler en parallèle sur le code, contourner le hook, publier, déployer ou élargir le périmètre.

## Arrêt

S'arrêter immédiatement si le gate n'est pas approuvé, si les preuves divergent ou si une décision de design manque.
