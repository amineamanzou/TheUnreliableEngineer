---
title: "Ma software factory : ce qu’elle m’enlève vraiment, et ce qu’elle me laisse"
locale: "fr"
articleSlug: "software-factory-travail-retire"
translationKey: "software-factory-travail-retire"
publishedAt: "2026-12-24"
label: "Expérimentations / SRE"
readTime: "8 min"
excerpt: "J’ai une dizaine de projets, et des agents qui attendent mes autorisations. Pourquoi j’ai monté une software factory de développeur seul, ce qui part en production sans moi, et ce qui me revient."
seoTitle: "Software factory en solo : near the loop, pas in the loop"
seoDescription: "Specs, review entre deux modèles, évaluations, budget de tentatives : comment je fais tourner une software factory sur une dizaine de projets, et ce qui me revient."
heroImage: "/blog/software-factory-travail-retire/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges regarde de côté, mains jointes, devant dix carrés de projets dont quatre allumés, une boucle avec un point posé juste à côté, et trois tentatives ratées suivies d’un signe pause"
---

J’ai une dizaine de projets en parallèle, et je n’arrive à travailler que sur quatre ou cinq à la fois. Pendant ce temps, quelque part dans un chat, un agent attend une énième autorisation, pour une action que mes process lui donnent déjà le droit de faire.

J’ai monté une software factory pour libérer ce temps-là. Mon avis : elle m’enlève le babysitting des agents, et elle me laisse deux métiers, product engineer et AI engineer. Je ne suis plus in the loop, je suis near the loop.

## Une mode qui finit par prendre

J’ai entendu parler de software factory en suivant des vidéos sur YouTube et des conférences. Je travaille aussi parfois dans les locaux d’un commercial, et j’y assiste à des entretiens : des startups cherchent des candidats qui ont déjà mis en place une software factory basée sur des PR, pour que les PO ne travaillent plus qu’avec cette interface.

Je vois ça grandir comme on a vu grandir OpenClaw. Au début, c’était une aberration de sécurité, un truc à la mode qui buzze et qui ne veut rien dire. Et ça a fini par prendre, au point que [les fournisseurs cloud se sont mis à le vendre](https://www.theregister.com/2026/02/04/cloud_hosted_openclaw/). Je me suis appliqué la même réflexion, avec mes dix projets.

## Ce que j’appelle une software factory

Pour moi, c’est le niveau au-dessus du harness d’agent : on prend plusieurs agents et on les fait collaborer pour shipper de la feature.

Le travail se déplace vers les spécifications. Je passe du temps à écrire ce que j’attends comme livrable, pour que l’agent sache ce qu’il doit tester et quel comportement il doit valider.

Il faut aussi que les agents aient de quoi vérifier leur propre travail. Chez moi, ça passe par une review où deux modèles se disputent, pour relever ce que le modèle qui exécute a oublié. Tous ces agents envoient leurs traces dans un outil d’observabilité d’agents, qui sert à faire des évaluations et à repérer les points de blocage. Si des agents attendent régulièrement à cause d’une permission, la factory doit détecter ce drift et le corriger.

Au bout, la factory change et se reconstruit autour de ce qu’elle constate dans ses évaluations. Dit comme ça, ça ressemble à une utopie. C’est la cible.

## Deux rôles pour moi

Le premier, c’est product engineer : dire à la factory quelle est mon intention, côté business et côté feature, et la traduire d’une manière qui soit testable. Le second, c’est AI engineer : m’occuper des agents, de leur processus d’évaluation, de la détection des mauvais patterns et des blocages.

La factory ne sert qu’à une chose : me décharger du toil. Ça ne sert à rien de répéter à quatre agents d’affilée dans la journée qu’ils ont le droit de relancer une review parce qu’un use case n’a pas été testé.

Ce qui est utile, c’est qu’elle sache faire un déploiement canary, aller regarder les métriques en prod, puis décider de propager à toute la production ou de faire un rollback. Toutes ces mécaniques, il faut les mettre en place. Ce sont des mécaniques de platform engineering, et le platform engineering, c’est un problème résolu.

## La première version

Je suis parti d’[Agent Orchestrator](https://github.com/OrchestratorInc/agent-orchestrator), un projet open source disponible sur GitHub. Il y en avait d’autres, j’ai pris celui-là en premier. Autour, j’ai construit des règles qui ne correspondent qu’à mon workflow. Je suis quasi sûr qu’il ne fonctionne pas en entreprise, où plusieurs personnes interviennent : ma factory est celle d’un solo dev.

Dans sa version la plus basique, il y avait beaucoup d’arrêts, pas de règles, et pas de preuves quand les agents terminaient. Le piège, c’est de croire que l’objectif est seulement de faire avancer un ticket ou une PR. Je veux aussi un contrôle sur le budget, sur le nombre de tentatives pour résoudre une PR, sur la façon dont elle est résolue, et sur les skills que partagent les agents.

Chaque profil d’agent a son rôle. L’agent qui écrit les spécifications n’a pas besoin d’accéder aux métriques de production. L’agent qui fait les tests de qualification en pré-prod a besoin de ces spécifications, et il en a encore besoin en prod pour contrôler que tout se passe bien.

## Ce que j’ai ajouté : les évaluations

Depuis, j’ai surtout ajouté l’évaluation, offline et online. Pour l’expliquer de la manière la plus humaine possible : on se pose en réunion et on étudie quatre cas où l’agent est intervenu. On regarde ses traces, les outils qu’il a appelés, les erreurs qu’il a relevées, pourquoi il a échoué. On évalue si son intervention était pertinente et concise, s’il était autonome ou défaillant. Et on cherche la root cause : un prompt à changer, un skill, ou un outil à améliorer.

## Un thread par projet, et un pour la factory

Au début, je croyais à l’utopie de gérer mes dix projets depuis un seul thread. Ce n’est pas ce qui arrive. J’ai un thread par projet, responsable du suivi des PR, de leur livraison et des points de blocage où je dois prendre une décision, parce qu’on y a mis exprès une condition d’intervention humaine. Mon objectif n’est pas non plus d’être out of the loop.

Au-dessus, j’ai un thread de plus, pour gérer la factory et l’améliorer. Le domaine est expérimental, alors je consomme du contenu sur YouTube. Quand une idée me paraît pertinente, je l’expose à mon agent : il vérifie les sources, il regarde si d’autres l’ont expérimentée, et on essaie de l’intégrer. Je ne sais pas si je suis en train de créer un monstre, oversize par rapport à mes besoins.

Ça ajoute une couche d’abstraction entre moi et mes projets, mais j’y gagne en tranquillité. Avant, quand je revenais sur le thread d’un projet, je devais relire et me remettre dans le contexte. Le dernier message de l’IA ne contient pas tout, alors je remontais les précédents, ou je lui demandais ce qu’on avait fait et ce qu’il manquait pour clôturer. On revient parfois sur un projet dix jours plus tard, parce qu’on a aussi une vie à l’extérieur, et c’est là qu’on oublie des choses. Une factory qui trace tout ça sous forme de PR, avec une méthodologie, c’est mieux que des sessions qui se perdent.

## Donner les clés de la production

Ce qui m’a fait peur, c’est de donner à l’agent la possibilité de mettre en production. Pour l’instant, je n’ai pas de projet où des clients viennent. J’en ai un, petit et familial.

J’avais cette idée que l’humain doit rester au centre de la review, et c’est encore le cas dans l’industrie. On a gagné en vélocité, on produit beaucoup de features, et le bottleneck reste l’intervention d’un ou deux humains pour valider une PR. J’ai déjà écrit que [la revue est le point de tension](/blog/ia-remplacer-developpeurs-taches/) dans beaucoup d’équipes. Ce bottleneck est en train de sauter. Il va remonter ailleurs, et on va les attaquer les uns après les autres, jusqu’à concentrer l’attention humaine sur celui où on a de la valeur à apporter.

Avec une bonne méthodologie, des rollbacks et une observabilité ouverte aux agents, j’ai de moins en moins de scrupules à déléguer cette review. Je demande aussi aux agents de prendre des screenshots et des vidéos qui illustrent la feature ou la correction déployée. Ces rapports sont plus digestes à regarder qu’une PR avec du code, et je peux y revenir pour décider si on continue ou si on annule le chantier.

## Ce qui part sans moi

Les PR front-end et les features assez triviales partent en production sans moi, du moment qu’elles sont testées.

Dès qu’un élément relève de la stratégie, d’un choix ou du confort utilisateur, le ticket passe à l’état bloqué et on se réfère à moi. Pareil pour le budget : un agent a droit à un nombre d’essais pour régler une PR. S’il le dépasse, le ticket est bloqué, et c’est moi qui décide. Soit j’agrandis ce nombre de tentatives parce que le projet est complexe, soit je l’augmente à titre exceptionnel et on revient ensuite au budget initial.

<figure class="explanatory-diagram">
  <a href="/blog/software-factory-travail-retire/two-routes-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/software-factory-travail-retire/two-routes-fr.svg" alt="Schéma des deux routes de la factory : une PR front-end ou une feature triviale, une fois testée, part en production sans moi ; un choix de stratégie ou de confort utilisateur, ou un budget de tentatives dépassé, bloque le ticket et le renvoie vers moi pour décision" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Les deux routes : ce qui part sans moi, et ce qui revient vers moi.</figcaption>
</figure>

## Ce que ça me coûte

Je reste sur le même abonnement, un forfait max chez un provider. La vélocité de ma factory et de mes logiciels dépend de ce plafond de verre. Si je vois arriver des besoins exceptionnels dans le mois, rien ne m’empêche d’en prendre un deuxième pour compléter.

On ne va pas se le cacher, cette factory m’a encouragé à le faire, et j’ai pris un second abonnement. Pour avoir à la fois un abonnement très subventionné et plusieurs modèles à confronter dans une review adversariale, il en faut deux.

Il existe aussi des software factories payantes, qui proposent du multi-modèle, mais moins subventionné. Warp en fait partie, et son fondateur, Zach Lloyd, a donné [une conférence sur la software factory](https://www.youtube.com/watch?v=0LeT996Hz3E). [Factory](https://factory.ai) et ses Droids aussi.

## Pas le même pipeline partout

Ça tourne sur une dizaine de projets, et ça ne marche pas pareil partout. Sur ce site, une PR peut être un article de blog. Je ne relance pas des tests et je ne demande pas de captures de l’interface : je ne modifie pas de code, j’ajoute du contenu. Sur une application Mac ou iOS, la CI/CD et la qualification sont différentes, avec des simulateurs et des environnements déportés.

On retrouve les blueprints du platform engineering : les projets ne se ressemblent pas, et ils n’ont pas tous besoin des mêmes.

## Chez mes clients, pas encore

Avec la typologie de clients que j’ai, je ne vois pas ça arriver chez eux : régulation, gouvernance, et un pays où l’IA est encore un sujet. En Europe, on réglemente d’abord et on innove après. Je n’ai pas de clients startup.

Je le vois par contre chez des freelances que je croise en conférence, dans la branche de l’IA agentique. Le marché commence à le demander.

## Faut-il s’y mettre ?

Ça dépend du profil. À un salarié dans un grand compte, dans un environnement stable, récompensé pour sa capacité à produire et sa séniorité, je dis : tu peux attendre un peu. À un freelance qui est dans cette niche de l’IA agentique, et qui veut prendre de l’avance sur les demandes de ses futurs clients, je dis de s’y mettre.

On l’a vu avec les agents permanents. On était tous là à se moquer d’OpenClaw, parce que côté sécurité c’était une passoire. Puis [Hermes](https://github.com/NousResearch/hermes-agent) est arrivé, avec un agent qui acquiert des skills et un très bon système de mémoire, et on a commencé à se dire : peut-être que je vais le mettre sur un Mac. Ensuite, tout s’est accéléré. Le créateur d’OpenClaw a été recruté par OpenAI. Grok Bot est sorti. [OpenBot](https://openbot.run) aussi, avec un design exceptionnel et une façon de traiter le problème que j’aime beaucoup. Et les gros providers s’y sont mis : Anthropic avec Claude Duet, OpenAI avec dots.

Alors je prends l’innovation pour ce qu’elle est. Au pire, si ça ne marche pas, ça a déjà amélioré mes compétences en évaluation et en platform engineering.
