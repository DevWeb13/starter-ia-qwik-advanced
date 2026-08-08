---
name: initialize-site-project
description: Initialiser Starter IA Qwik Advanced à partir d'un brief client réel et explicite. Utiliser lorsque l'utilisateur demande de démarrer un nouveau site dans ce template ; ne pas utiliser pour maintenir la fondation Advanced elle-même ni sans brief identifiable.
---

# Initialiser un site

## Déclenchement

Exiger une demande d'initialisation explicite. Confier le cadrage à `site_director` lorsqu'il est disponible.

## Entrées obligatoires

- brief client, produit, utilisateurs et résultat attendu ;
- contraintes, fonctionnalités essentielles et non-objectifs ;
- identité et sources fournies ;
- branche de travail dédiée.

## Sources autorisées

Le brief et les fichiers du dépôt priment. Utiliser le web seulement pour vérifier un fait demandé, jamais pour inventer le client.

## Étapes

1. Lire `AGENTS.md`, `PROJECT.md`, `STATUS.md` et `QUALITY.md`.
2. Séparer faits, hypothèses réversibles, inconnues et décisions humaines.
3. Remplacer l'identité de template par le projet réel dans les documents, sans développer le produit.
4. Initialiser `CONTENT.md`, `SEO.md` et `LAUNCH.md` selon les faits disponibles.
5. Conserver `DESIGN_STATUS=PENDING` et définir une première mission bornée dans `STATUS.md`.
6. Vérifier cohérence, absence de marqueurs et absence de secret.

## Livrables

Documents de contexte initialisés, prochaine action unique et liste explicite des hypothèses/inconnues.

## Réussite

Le projet réel est compréhensible sans contexte oral, aucun faux fait n'est ajouté et aucune fonctionnalité n'est développée.

## Interdictions

Ne pas créer de faux client, design, dépendance, service, base de données, authentification ou déploiement.

## Arrêt

S'arrêter si le produit, les utilisateurs, le résultat ou une contrainte critique ne peuvent pas être établis sans invention.
