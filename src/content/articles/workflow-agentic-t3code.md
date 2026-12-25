---
title: "252 threads ouverts, 4 archivés : pourquoi je passe à T3 Code"
locale: "fr"
articleSlug: "workflow-agentic-t3code"
translationKey: "workflow-agentic-t3code"
publishedAt: "2027-02-04"
label: "Expérimentations / IA"
readTime: "5 min"
excerpt: "Des chats, puis des agents dans le terminal, puis une software factory. À chaque étape j’ai gagné du temps, et perdu le fil d’un peu plus de conversations. L’évolution de mon workflow agentic, et ce que j’attends de T3 Code."
seoTitle: "Mon workflow agentic en 2026, et pourquoi je passe à T3 Code"
seoDescription: "Claude Code, Codex, software factory : comment mon workflow agentic a évolué, pourquoi mes threads débordent, et ce que j’attends de T3 Code."
heroImage: "/blog/workflow-agentic-t3code/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges compare un mur de bulles de discussion, sous le nombre 252, et un bac qui en contient quatre, sous le nombre 4, au-dessus d’une coche, d’une lune et de la mention T3 CODE"
---

La veille de Noël, j’ai demandé à un agent de compter ce qui traînait sur mon Mac. 252 threads Codex non archivés, contre 4 archivés. 259 copies de travail Git ouvertes, dont 64 pour des PR déjà fusionnées.

J’ai une software factory, de l’observabilité sur mes agents, des évaluations. Et je ne sais pas ranger une conversation terminée.

## Comment j’en suis arrivé là

En janvier 2026, coder entièrement avec l’IA, pour moi, c’était du vibe coding. J’ai raconté [ce changement d’avis](/blog/bilan-experimentations-2026/). En mai, avec un projet d’agentic SRE, je m’y suis remis pour de bon.

En juin, mes agents tournaient de plus en plus sur mon Mac et gagnaient en autonomie, surtout Codex et Pi. J’ai [monté un Langfuse en local](/blog/observabilite-agents-langfuse-local/) pour voir ce qu’ils faisaient.

À l’automne, j’en avais assez de répéter les mêmes règles d’un projet à l’autre. J’ai construit [ma software factory](/blog/software-factory-travail-retire/) : des agents qui prennent un ticket, livrent une PR et se relisent entre eux. Celle-là, je la garde. Elle m’a vraiment enlevé la répétition des process.

À chaque étape, le nombre de choses qui avancent en parallèle a augmenté. Ma capacité à les suivre, non.

## La promesse du thread unique

J’espérais que la factory rassemblerait tout dans une seule discussion. Un orchestrateur, un fil, et moi qui réponds quand on a besoin de moi.

En pratique, suivre un orchestrateur dans un seul thread, c’est pénible. Il parle d’une migration, puis d’une correction sur un autre projet, puis me redemande un accord sur le premier sujet. Je saute quand même d’un sujet à l’autre, sauf que maintenant tout est mélangé dans la même colonne.

Côté applications, Codex et Claude me posent le même problème. Un sujet se termine et le thread reste là. Un sujet est reporté et il reste là aussi. Au bout de deux semaines, les deux se ressemblent.

## Ce qui me manquait : deux gestes

En essayant de décrire mon besoin, je suis tombé sur deux gestes très simples. « C’est fini, range. » Et « pas maintenant, rappelle-le-moi. »

On a ça dans nos mails depuis des années. Dans mes outils d’agents, je faisais les deux de tête.

J’ai d’abord regardé Orca, qui m’intéressait pour faire tourner des agents sur une autre machine. Au moment où j’ai comparé, la mise en veille d’un sujet n’était encore qu’une PR ouverte. J’ai demandé si on pouvait scripter le comportement qui me manquait. En partie, oui, mais je me retrouvais avec un deuxième panneau à côté du premier, et un projet qui bouge tous les jours à suivre.

## Pourquoi T3 Code

[T3 Code](https://github.com/pingdotgg/t3code) est une interface open source, sous licence MIT, qui pilote les agents déjà installés sur ta machine : Claude Code, Codex, Pi et d’autres. Il utilise les abonnements auxquels tu es déjà connecté.

Ce qui m’a décidé tient dans [sa documentation des threads](https://github.com/pingdotgg/t3code/blob/main/docs/user/thread-sidebar.md) :

- **Settle.** Le sujet est fini. Le thread se range tout seul quand sa PR est fusionnée ou fermée, ou après sept jours sans activité. Un message le rouvre.
- **Snooze.** Le sujet est reporté. Le thread disparaît jusqu’à une date, et revient plus tôt si l’agent a une question ou une erreur.
- **Groupes.** Plusieurs threads d’un même sujet restent ensemble, même entre deux projets ou deux machines. C’est encore en bêta, à activer dans les réglages.

La fermeture est liée à la PR, et chez moi presque tout finit en PR. C’est ce rangement-là que j’attends.

<figure class="explanatory-diagram">
  <a href="/blog/workflow-agentic-t3code/thread-states-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/workflow-agentic-t3code/thread-states-fr.svg" alt="Schéma : un thread actif part vers Settled quand sa PR est fusionnée, ou vers Snoozed quand le sujet est reporté, et revient dans les actifs si un message arrive ou si l’agent a une question" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Fini ou reporté : deux états que je gérais de tête.</figcaption>
</figure>

## Je bascule tout, sans l’historique

On m’a conseillé d’essayer sur un seul projet pendant une semaine. C’est raisonnable, et je n’en veux pas. Avec un projet dans T3 Code et neuf ailleurs, j’ajoute un endroit à surveiller, et je ne teste pas le problème que j’ai.

Je bascule donc tous mes usages d’un coup, et je n’importe pas mes anciens threads. Si un sujet compte, il a une PR ou une issue. Pour le reste, je crois que je n’y serais jamais retourné.

J’ai aussi pris la version nightly, installée avec Nix depuis GitHub. Le projet publie plusieurs versions par jour. Je fige la mienne et je la mets à jour quand je le décide.

## Ce que T3 Code ne règle pas

Les agents de ma factory n’y apparaissent pas d’eux-mêmes. Il va falloir décider lesquels méritent un thread, et je pencherais pour les seuls cas où l’on attend ma décision.

Le nettoyage des copies de travail est désactivé par défaut. Il faudra que je choisisse une règle, sinon les 64 de tout à l’heure resteront là.

Et je sépare le reste. Pour l’administratif, la compta et les tâches de tous les jours, je prépare un autre agent, [Hermes](https://github.com/NousResearch/hermes-agent), sur une autre machine. Il n’a pas besoin de parler à T3 Code. Ce sont deux besoins différents.

## Où j’en suis au moment où j’écris

J’écris ces lignes le 25 décembre. T3 Code est installé, il voit mes deux abonnements, et je n’y ai pas encore basculé mes projets. Je n’ai donc pas de retour d’usage à te vendre, seulement une raison de changer.

Dans quelques semaines, je referai le comptage de la veille de Noël, dans T3 Code cette fois : combien de threads ouverts, combien rangés, et combien de copies de travail pour des PR déjà fusionnées.
