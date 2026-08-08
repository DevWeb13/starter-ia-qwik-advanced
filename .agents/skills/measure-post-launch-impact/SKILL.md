---
name: measure-post-launch-impact
description: Mesurer l'impact après un lancement humainement confirmé en comparant une période définie à une baseline documentée. Utiliser lorsque les données autorisées sont disponibles ; ne pas conclure sans méthode, qualité de données ou fenêtre suffisante.
---

# Mesurer l'impact post-lancement

## Déclenchement

Utiliser `impact_analyst` après lancement réel et période d'observation convenue.

## Entrées obligatoires

Date de lancement, baseline, objectifs, événements, fenêtre, segments, changements concomitants et accès autorisé aux données.

## Sources autorisées

Données analytics consenties, exports fournis, logs agrégés autorisés et plan de mesure de `LAUNCH.md`.

## Étapes

1. Vérifier définition, complétude et comparabilité des métriques.
2. Reproduire la baseline et documenter les changements de contexte.
3. Calculer résultats et incertitudes sans modifier les sources.
4. Distinguer observation, corrélation et causalité.
5. Proposer des hypothèses ou mesures suivantes proportionnées.

## Livrables

Rapport daté dans `artifacts/marketing/` avec méthode, résultats, limites et données utilisées.

## Réussite

Chaque conclusion est reproductible, bornée par les limites et reliée à l'objectif initial.

## Interdictions

Ne pas altérer les données, masquer un résultat négatif, extrapoler abusivement ou déclencher une action externe.

## Arrêt

S'arrêter si consentement, baseline, fenêtre ou qualité de données ne permettent pas une conclusion honnête.
