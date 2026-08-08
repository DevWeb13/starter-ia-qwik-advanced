# Projet

> État de la fondation Advanced : `INITIALIZED`
>
> État d'un futur site client : non applicable tant que le skill `initialize-site-project` n'a pas reçu de brief réel.

## Identité

- Nom : Starter IA Qwik Advanced
- Résumé : fondation Qwik et Codex pour orchestrer, avec validations humaines, la production complète de sites.
- Type de produit : template de développement et d'orchestration, pas site client.
- Dépôt : `DevWeb13/starter-ia-qwik-advanced`

## Problème

Une fondation Qwik seule ne définit ni les responsabilités des spécialistes, ni les livrables intermédiaires, ni les gates nécessaires pour produire un site traçable sans laisser plusieurs agents modifier le code en parallèle.

## Utilisateurs

- équipes qui initialisent un site à partir d'un brief réel ;
- opérateurs humains qui valident le design, la preview et le lancement ;
- agents Codex spécialisés activés uniquement lorsque leur rôle est nécessaire.

## Résultat attendu

Un socle versionné qui guide le flux brief → recherche → SEO/conversion → UX → design → validation humaine → architecture → développement → revues → preview → lancement → mesure, sans automatiser prématurément tout le pipeline.

## Fonctionnalités essentielles

- quatorze agents projet étroits avec entrées, sorties, limites et permissions proportionnées ;
- quatorze skills spécialisés et activables indépendamment ;
- design gate textuel et humain avant toute implémentation visuelle ;
- garde-fous déterministes autour de Git, des secrets, des commandes destructrices et de la production ;
- artefacts séparés pour recherche, design, QA, release et marketing.

## Non-objectifs

- créer un site client ou une maquette client dans cette fondation ;
- ajouter SaaS, authentification, base de données, paiement, API OpenAI, Agents SDK ou Vercel ;
- déployer, fusionner ou publier automatiquement ;
- exécuter les quatorze agents à chaque mission.

## Contraintes durables

- Qwik City, TypeScript strict et sortie statique restent la fondation applicative.
- Un seul agent, `frontend_builder`, peut être propriétaire du code applicatif à un instant donné.
- Les travaux parallèles sont indépendants et principalement en lecture ; les écritures sur un même périmètre restent séquentielles.
- Les validations `DESIGN_STATUS=APPROVED`, preview et lancement sont humaines.
- Aucun secret ou état personnel Codex n'entre dans Git.

## Critères de réussite

- les agents et skills sont découvrables avec la syntaxe Codex actuelle ;
- le design gate bloque l'implémentation visuelle tant que le statut est `PENDING` ;
- les garde-fous sont couverts par des tests unitaires ;
- la fondation Qwik et les contrôles de `QUALITY.md` restent verts.

## Décisions encore ouvertes

- les MCP seront ajoutés uniquement lorsqu'un futur workflow démontre un besoin externe précis ;
- l'automatisation complète du pipeline et les profils de permissions bêta restent hors de cette fondation.
