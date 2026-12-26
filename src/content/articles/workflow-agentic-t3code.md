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

La veille de Noël, j’ai demandé à un agent de compter ce qui traînait sur mon Mac, et le résultat pique un peu. 252 threads Codex non archivés, contre 4 archivés. 259 copies de travail Git ouvertes, dont 64 pour des PR déjà fusionnées. Bon. J’ai une software factory, de l’observabilité sur mes agents, des évaluations, et je ne sais pas ranger une conversation terminée.

Je te raconte donc comment mon workflow avec les agents a évolué en 2026, comment j’ai fini par perdre le fil au milieu de mes propres threads, et pourquoi je passe à T3 Code, une interface où un sujet terminé finit par débarrasser le plancher.

## Comment j’en suis arrivé là

En janvier 2026, coder entièrement avec l’IA, pour moi, c’était du vibe coding, et j’ai raconté [comment j’ai changé d’avis](/blog/bilan-experimentations-2026/). Je m’y suis remis pour de bon en mai avec un projet d’agentic SRE, et en juin mes agents tournaient de plus en plus sur mon Mac, surtout Codex et Pi, avec de plus en plus d’autonomie. Comme je voulais quand même savoir ce qu’ils fabriquaient dans mon dos, j’ai [monté un Langfuse en local](/blog/observabilite-agents-langfuse-local/).

À l’automne, j’en avais assez de répéter les mêmes règles d’un projet à l’autre, tel un prof en début d’année. J’ai donc construit [ma software factory](/blog/software-factory-travail-retire/), avec des agents qui prennent un ticket, livrent une PR et se relisent entre eux. Celle-là je la garde, car elle m’a vraiment enlevé la répétition des process.

Par contre, à chaque étape il y a eu plus de choses qui avançaient en parallèle, et toujours une seule tête pour les suivre. La mienne, et elle n’a pas eu de mise à jour.

## Le rêve du thread unique

J’espérais que la factory rassemblerait tout dans une seule discussion. Un orchestrateur, un fil, et moi qui réponds quand on a besoin de moi. Sur le papier c’est beau.

En pratique, c’est pénible à suivre. L’orchestrateur te parle d’une migration, il enchaîne sur une correction dans un autre projet, puis il te redemande un accord sur le premier sujet, que tu as eu largement le temps d’oublier. Au final je saute toujours d’un sujet à l’autre, mais maintenant tout est mélangé dans la même colonne, comme une réunion où tout le monde parle en même temps.

Côté applications, Codex et Claude me posent le même souci. Quand un sujet se termine, le thread reste là. Quand je le reporte, il reste là aussi. Au bout de deux semaines les deux se ressemblent comme deux gouttes d’eau.

## Deux gestes tout bêtes

En essayant de décrire mon besoin, je suis tombé sur deux gestes très simples : pouvoir dire « c’est fini, range » et « pas maintenant, rappelle-le-moi ». On a ça dans nos mails depuis des années. Dans mes outils d’agents, je faisais encore les deux de tête, avec le succès que tu as vu plus haut.

J’ai d’abord regardé Orca, qui m’intéressait pour faire tourner des agents sur une autre machine. Au moment où j’ai comparé, la mise en veille d’un sujet y était encore une PR ouverte. J’ai demandé si on pouvait scripter ce qui me manquait, et c’était possible en partie, mais je me retrouvais avec un deuxième panneau à côté du premier, et je devais en plus suivre un projet qui bouge tous les jours. Pour quelqu’un qui cherche à avoir moins de choses à surveiller, ça commence mal.

## Pourquoi T3 Code

[T3 Code](https://github.com/pingdotgg/t3code) est une interface open source, sous licence MIT, qui pilote les agents déjà installés sur ta machine, genre Claude Code, Codex ou Pi, avec les abonnements auxquels tu es déjà connecté.

Ce qui m’a décidé, c’est [la gestion des threads](https://github.com/pingdotgg/t3code/blob/main/docs/user/thread-sidebar.md). Quand un sujet est fini, le thread passe en « Settled ». Il se range tout seul dès que sa PR est fusionnée ou fermée, ou après sept jours sans activité, et un simple message le rouvre. Quand je veux reporter un sujet, je le mets en « Snooze », comme un réveil le lundi matin : il disparaît jusqu’à la date choisie, et il revient plus tôt si l’agent a une question ou une erreur. Et pour les gros chantiers, une fonction en bêta, à activer dans les réglages, garde ensemble plusieurs threads d’un même sujet, même entre deux projets ou deux machines.

Chez moi presque tout finit en PR, donc le rangement devrait se faire sans que j’y pense. Et c’est tout ce que je lui demande.

<figure class="explanatory-diagram">
  <a href="/blog/workflow-agentic-t3code/thread-states-fr.svg" title="Ouvrir le schéma en grand"><img src="/blog/workflow-agentic-t3code/thread-states-fr.svg" alt="Schéma : un thread actif part vers Settled quand sa PR est fusionnée, ou vers Snoozed quand le sujet est reporté, et revient dans les actifs si un message arrive, si l’agent a une question ou à la date choisie" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Fini ou reporté : deux états que je gérais de tête.</figcaption>
</figure>

## Je déménage d’un coup

On m’a conseillé d’essayer sur un seul projet pendant une semaine. Le conseil est raisonnable, mais avec un projet dans T3 Code et neuf ailleurs, j’ajoute surtout un endroit de plus à surveiller, et c’est justement de ça que je veux sortir. Je bascule donc tous mes usages d’un coup, et je laisse mes anciens threads derrière moi, comme les cartons qu’on n’a pas ouverts depuis le dernier déménagement. Si un sujet compte, il a une PR ou une issue. Pour le reste, je crois que je n’y serais jamais retourné.

<figure class="explanatory-diagram">
  <img src="/blog/workflow-agentic-t3code/scene.webp" alt="Des bulles à trois points dépassent de cartons fermés et poussiéreux sous une toile d’araignée. Dans la case voisine, un tiroir se referme sur une bulle." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>J’ai encore des cartons qui attendent une réponse.</figcaption>
</figure>

J’ai aussi pris la version nightly, installée avec Nix depuis GitHub. Le projet publie plusieurs versions par jour, donc je fige la mienne et je la mets à jour quand je le décide, sinon je vais passer mes matinées à lire des changelogs.

## Ce qu’il me reste à décider

Les agents de ma factory n’apparaissent pas d’eux-mêmes dans T3 Code. Il faut donc que je choisisse lesquels méritent un thread, et je pencherais pour ceux qui attendent une décision de ma part. Il faut aussi que j’active le nettoyage des copies de travail et que je lui donne une règle, sinon les 64 de tout à l’heure seront encore là à Noël prochain, avec des petits frères.

Pour l’administratif, la compta et les tâches de tous les jours, je prépare un autre agent, [Hermes](https://github.com/NousResearch/hermes-agent), qui vivra sur une machine à part, avec son propre compte.

Au moment où j’écris, le 25 décembre, T3 Code est installé, il voit mes deux abonnements, et la bascule de mes projets est la prochaine étape. Dans quelques semaines, je referai le comptage de la veille de Noël, dans T3 Code cette fois : combien de threads ouverts, combien rangés, et combien de copies de travail pour des PR déjà fusionnées.
