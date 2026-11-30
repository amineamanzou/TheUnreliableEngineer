---
title: "Mémoire d’agents : ce qui doit survivre à une conversation, et où le ranger"
locale: "fr"
articleSlug: "memoire-agent-conversation"
translationKey: "memoire-agent-conversation"
publishedAt: "2026-12-31"
label: "Expérimentations / SRE"
readTime: "7 min"
excerpt: "Je réexpliquais mon entreprise à un agent pour la dixième fois. Des fichiers Markdown au graphe de connaissances : ce que j’ai essayé, ce qui n’a jamais servi, et par où commencer."
seoTitle: "Mémoire d’agents : du fichier Markdown au graphe de connaissances"
seoDescription: "LLM Wiki, capture automatique dans ChromaDB, PostgreSQL et graphe de connaissances : ce que j’ai essayé pour la mémoire de mes agents, ce qui n’a jamais été requêté, et quatre vidéos pour démarrer."
heroImage: "/blog/memoire-agent-conversation/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges pointe un doigt sur sa tempe devant trois fichiers Markdown empilés, une prise débranchée sous le nombre 431 500, et un petit graphe dont un nœud est vert et un autre rouge"
---

Je suis dans un chat, et je réexplique pour la dixième fois mon entreprise à un agent : son contexte, son statut, ses process administratifs. Et je me rends compte que tout ça tient dans un fichier Markdown, posé dans le projet, que la prochaine session peut lire toute seule.

Tout part de là. Depuis, j’ai essayé plusieurs mémoires, et j’en garde un test simple : si tu débranches ta mémoire et que ton agent continue à fonctionner pareil, c’est qu’elle ne servait à rien.

## D’un projet à l’autre

On se retrouve vite avec plein de fichiers .md, ou un dossier docs dans chaque projet. Puis on voit que certaines informations sont communes à tous. La structure qui porte ces projets, c’est toujours la même entreprise. Mon agent n’a donc pas intérêt à déposer le contexte de mon entreprise dans le dossier docs de chaque projet. Il doit le déposer ailleurs, et c’est là qu’on commence à s’intéresser aux mémoires.

J’appelle ça une mémoire spatiale : elle sert d’un projet à l’autre.

## D’un incident à l’autre

Chez un client, j’ai travaillé sur un agent SRE. Il doit savoir investiguer dans la topologie de l’entreprise, et il a besoin de MCP pour aller diagnostiquer et recommander une résolution à la personne qui traite le ticket d’incident. Ça, c’est faisable.

Le piège, c’est que les incidents ont des patterns. Un humain se dit : celui-là, je le connais, on l’a résolu la semaine dernière, il vient de tel problème temporaire. Plusieurs agents qui traitent plusieurs tickets sur dix jours croisent le même incident. Chacun doit deviner, de manière peu déterministe, que c’est le même, puis refaire la même investigation. Avec des LLM, la probabilité qu’ils fassent le lien diminue quand le nombre d’incidents augmente.

Alors on ajoute une couche, qu’on appelle une mémoire. Elle permet à l’agent de se dire : ce symptôme, je l’ai croisé la semaine dernière dans l’incident numéro 1090, je vais comparer ses symptômes avec ceux de l’incident en cours.

Celle-là, c’est une mémoire temporelle.

## Le LLM Wiki, parce que c’est le plus abordable

Le premier système que j’ai mis en place, comme tout le monde, c’est le [LLM Wiki d’Andrej Karpathy](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). Un index, des fichiers .md, et du soin sur la façon dont ils sont rédigés et indexés. On obtient une arborescence dans laquelle l’agent vient piocher.

Le problème n’est pas résolu pour autant. Sur des sujets fins, des sujets d’expertise, un agent se trompe très facilement parce qu’il a cherché dans le mauvais dossier. Il sait qu’un incident de disque se traite en regardant la rotation de logs sur telle plateforme. Sur une autre plateforme, la rotation de logs est peut-être interdite. Et il prend quand même la citation de la plateforme 1 pour appliquer la correction sur la plateforme 2.

## Pourquoi on en arrive aux graphes

C’est là qu’on comprend l’intérêt d’un graphe, et qu’on entre dans un domaine qui dépasse mes connaissances : les graphes de connaissances, les knowledge graphs.

L’idée se dit simplement. Dans un graphe de connaissances, les nœuds sont des choses, et les liens entre elles portent un nom. Chaque fait s’écrit comme un triplet, sujet, relation, objet : c’est le modèle que décrit le [RDF Primer du W3C](https://www.w3.org/TR/rdf11-primer/). « Rotation de logs, autorisée sur, plateforme 1 » est un fait. « Rotation de logs, interdite sur, plateforme 2 » en est un autre. L’agent ne peut plus les confondre, parce que la plateforme fait partie du fait.

<figure class="explanatory-diagram">
  <a href="/blog/memoire-agent-conversation/wiki-or-graph-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/memoire-agent-conversation/wiki-or-graph-fr.svg" alt="Schéma : à gauche, un fichier Markdown de la plateforme 1 dit de regarder la rotation de logs, et l’agent applique la correction sur la plateforme 2 où elle est interdite ; à droite, un graphe relie l’incident disque à la rotation de logs, autorisée sur la plateforme 1 et interdite sur la plateforme 2" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Le même fait, rangé de deux façons.</figcaption>
</figure>

Reste à décider quels types de choses et quelles relations on a le droit d’écrire. Ça, c’est l’ontologie : le vocabulaire sur lequel on s’accorde avant de remplir le graphe. La définition qui fait référence est [celle de Tom Gruber](https://tomgruber.org/writing/definition-of-ontology), et elle date de 1993.

Rien de tout ça n’est né avec les LLM. Google a popularisé le terme en 2012 avec [son Knowledge Graph](https://blog.google/products/search/introducing-knowledge-graph-things-not/) et une formule, « things, not strings ». Pour aller plus loin, [la synthèse d’Aidan Hogan et de ses coauteurs](https://arxiv.org/abs/2003.02320) fait le tour du sujet.

## Memory Hub, pour les projets plus complexes

C’est à ce moment-là que j’ai démarré un autre projet, Memory Hub, une mémoire avancée. Pour les projets simples, où une mémoire basique suffit, je reste sur le LLM Wiki. Pour les projets plus complexes, j’expérimente avec ce système.

La mémoire vit dans une base PostgreSQL. Les agents n’y écrivent jamais directement : ils passent par un serveur [MCP](https://modelcontextprotocol.io/), lisent un contexte borné et déposent des propositions. Chaque fait garde sa source, la période pendant laquelle il est vrai et la date à laquelle il a été enregistré. Une correction remplace l’ancienne version sans l’effacer. La mémoire est cloisonnée par domaine et par niveau de confidentialité. Et les index de recherche se reconstruisent à partir de la base.

Je n’ai pas fait avancer ce projet récemment.

## La mémoire que personne ne requêtait

Avant ça, j’avais essayé [MemPalace](https://github.com/MemPalace/mempalace), un projet qui branche des hooks sur l’agent pour retenir ce que tu lui dis, et qui range tout ça dans une base ChromaDB. Comme j’ai de l’observabilité d’agents sur ma machine, j’ai constaté que le système accumulait des informations sans jamais être requêté. Il y a même eu un dysfonctionnement, et le comportement de mes agents n’a pas changé.

Quand j’ai fait l’inventaire, le 1er août, la base contenait 431 500 documents. Les hooks n’écrivaient plus depuis le 9 juillet. Dans l’historique de mes sessions, je n’ai retrouvé aucun appel de recherche. Toutes les sources d’origine existaient encore, alors je l’ai supprimé.

Le projet est actif, et je ne juge que mon installation. J’en ai gardé le test du débranchement.

## Ce que font Hermes et les providers

Aujourd’hui, une des mémoires les plus impressionnantes, c’est celle de Hermes. Ce qui ressort de [sa documentation](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory), c’est qu’elle est petite et bornée. Deux fichiers, MEMORY.md pour les notes de l’agent et USER.md pour le profil de l’utilisateur, limités à 2 200 et 1 375 caractères, injectés dans le prompt au début de chaque session. Quand c’est plein, l’agent fait de la place lui-même. Les procédures, elles, vont dans des skills.

C’est l’inverse de ma mémoire jamais requêtée : l’agent n’a pas à penser à chercher, sa mémoire est déjà sous ses yeux.

L’autre système qui avait marqué les gens, c’est celui de Claude Code, quand son code a fuité fin mars. On y a vu [une mémoire à trois niveaux](https://www.deeplearning.ai/the-batch/claude-codes-source-code-leaked-exposing-potential-future-features-kairos-and-autodream) : un index toujours chargé, qui ne contient que des pointeurs vers des fichiers Markdown lus à la demande, et des transcripts qu’on ne charge pas mais dans lesquels on peut chercher. Un index et des fichiers Markdown : on n’est pas loin du LLM Wiki.

Chez OpenAI, les réglages de ChatGPT ont [une catégorie Mémoire](https://help.openai.com/en/articles/8590148-memory-faq). Chacun met ça en place de son côté.

## Les agents permanents ramènent le sujet

Avec la démocratisation des agents permanents, Grok Bot, dots ou Claude Duet, les systèmes de mémoire reviennent. On veut qu’un agent permanent soit proactif, qu’il connaisse mon contexte et qu’il s’en souvienne sur le long terme. Quand on nous livre un agent permanent avec son harness, la couche mémoire est donc livrée par défaut.

Ça pose des soucis, parce que les gens veulent compartimenter : séparer le privé du pro, tel projet de tel autre. J’ai vu le témoignage d’un utilisateur d’[OpenBot](https://openbot.run) : l’outil utilisait son Codex par défaut, pas une instance indépendante, et ça créait du bruit dans sa mémoire. La documentation de Hermes prévient du même risque : un seul agent par répertoire, sinon deux agents écrivent dans la même mémoire.

Ce sont des problèmes d’ingénierie, et ils se régleront avec la maturité de ces produits.

## Par où commencer

Pour l’instant, je n’ai pas d’objectif de construire une mémoire : ce n’est pas mon domaine. J’essaie juste d’améliorer mes workflows agentiques.

À quelqu’un qui veut comprendre ce qu’est un harness, et la brique mémoire dedans, je conseille quatre vidéos :

- [Andrej Karpathy, « Software Is Changing (Again) »](https://www.youtube.com/watch?v=LCEmiRjPEtQ) : le LLM vu comme un système d’exploitation, avec la fenêtre de contexte comme mémoire de travail.
- [Harrison Chase, de LangChain, chez Sequoia](https://www.youtube.com/watch?v=vtugjs2chdA) : pourquoi les agents qui tiennent sur la durée doivent autant au harness qu’au modèle.
- [Charles Packer, de Letta et MemGPT](https://www.youtube.com/watch?v=E0k9Ppq6yXY) : un workshop complet sur les agents à état et leurs blocs de mémoire.
- [Stefania Druga, de Sakana AI](https://www.youtube.com/watch?v=R3-anFK1YM8) : une mémoire mesurée sur des agents de recherche, qui ne paie que sur les tâches longues.

Et avant d’installer une mémoire de plus, je débranche celle que j’ai, et je regarde si quelque chose change.
