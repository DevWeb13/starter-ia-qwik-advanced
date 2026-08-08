# Design

DESIGN_STATUS=PENDING

## Portée

Ce fichier représente le gate de design du prochain site initialisé. La fondation Advanced n'est pas elle-même un projet de design client.

## Direction proposée

Aucune. Les concepts futurs appartiennent à `artifacts/design/concepts/` et doivent être comparables, sourcés et distincts.

## Validation humaine

- Statut autorisé : `PENDING` ou `APPROVED`.
- Seul un humain peut demander le passage à `APPROVED`.
- `visual_designer` ne peut jamais approuver son propre travail.
- L'approbation doit préciser ici l'approbateur, la date et la référence de l'artefact figé dans `artifacts/design/approved/`.
- Toute modification substantielle après approbation remet le statut à `PENDING`.

## Preuve d'approbation

- Approuvé par : non applicable
- Date : non applicable
- Artefact figé : non applicable

## Gate d'implémentation

`frontend_builder` et le skill `implement-approved-design` doivent s'arrêter tant que la ligne exacte `DESIGN_STATUS=APPROVED` n'est pas présente. Le hook projet bloque aussi les modifications des principaux chemins visuels pendant l'état `PENDING`.
