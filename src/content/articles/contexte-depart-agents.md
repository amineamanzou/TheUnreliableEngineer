---
title: "Mes agents lisaient 40 modes d’emploi avant de commencer à travailler"
locale: "fr"
articleSlug: "contexte-depart-agents"
translationKey: "contexte-depart-agents"
publishedAt: "2027-01-28"
label: "Expérimentations / IA"
readTime: "5 min"
excerpt: "Quarante skills annoncés au départ, des règles chargées en double et des connecteurs personnels dans une session de code : ce que j’ai trouvé en mesurant ce que mes agents portent avant leur première action."
seoTitle: "Contexte des agents IA : mesurer ce qu’ils chargent au départ"
seoDescription: "Jusqu’à 48 skills annoncés, des instructions en double, une première requête de 75 000 tokens : comment je mesure et je réduis le contexte de départ de mes agents."
heroImage: "/blog/contexte-depart-agents/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges se tient la tête à côté d’un terminal écrasé par une pile de fiches, d’une jauge dans le rouge et du nombre 40 barré, remplacé par 10"
---

J’ouvre une session, je demande une petite correction de rien du tout, et avant même d’avoir lu ma phrase, l’agent a déjà reçu la liste de 48 skills. Sur mon Claude personnel, cette première requête pèse environ 75 000 tokens. C’est comme demander à quelqu’un de changer une ampoule et lui faire lire d’abord les notices de tous les appareils de la maison, grille-pain compris.

<figure class="explanatory-diagram">
  <img src="/blog/contexte-depart-agents/scene.webp" alt="Un petit robot coincé sous une pile de notices illustrées tend une pince vers une ampoule au filament cassé. Un grille-pain rouge trône au sommet." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>Attends, il reste la notice du sèche-linge.</figcaption>
</figure>

Aujourd’hui on parle donc du contexte de départ, c’est-à-dire tout ce qu’un agent embarque dans ses valises avant sa première action. Je te montre d’où ça vient, ce que j’ai trouvé en le mesurant dans ma software factory, comment j’ai fait le tri, et l’alerte que j’ai posée pour éviter qu’il reprenne du poids dans mon dos.

## Un skill ne pèse rien, quarante si

Un skill, c’est un dossier avec des instructions que l’agent peut ouvrir quand il en a besoin. Au départ il ne voit qu’un nom et une description, donc c’est léger, et comme c’est léger on en ajoute sans trop réfléchir. On en prend un pour la compta, un pour les réseaux sociaux, et puis un matin on se réveille avec quinze skills pour OpenTelemetry.

Et comme je les installais au niveau de la machine, tout le monde en profitait. Mon agent qui corrige du CSS connaissait donc aussi le plan comptable, et à ma connaissance ça n’a jamais aidé personne à centrer une div.

## Ce que j’ai trouvé dans les valises

J’ai déjà raconté [ma software factory](/blog/software-factory-travail-retire/), celle qui fait avancer mes projets à coups de PR. En décembre, j’ai voulu voir ce que ses agents recevaient vraiment au lancement, et ça valait le détour.

Côté Claude, chaque agent recevait les mêmes vingt skills, dont mes fameux quinze pour OpenTelemetry, quel que soit le projet. Par-dessus venaient les skills fournis d’office et ceux de mon compte. Les instructions du projet étaient chargées deux fois, sans doute pour être bien sûr qu’il avait compris, et il lisait même les règles du coordinateur, qui ne le regardent pas.

Côté Codex, c’était encore mieux. Il avait jusqu’à 41 skills, avec les connecteurs de mon compte ChatGPT personnel, et aucun des skills de la factory. En gros, il avait de quoi aller modifier mes documents Google, mais rien pour lui expliquer comment on livre une PR chez moi.

Et le pire, c’est que personne n’a décidé ça. C’est arrivé petit à petit, une installation après l’autre, comme un garage qu’on remplit en se disant qu’on triera au printemps.

<figure class="explanatory-diagram">
  <a href="/blog/contexte-depart-agents/starting-context-fr.svg" title="Ouvrir le schéma en grand"><img src="/blog/contexte-depart-agents/starting-context-fr.svg" alt="Schéma avant et après : avant, un agent de la factory reçoit une quarantaine de skills et des connecteurs personnels ; après, il reçoit le profil de son rôle et de son projet" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Le même agent, avant et après le tri.</figcaption>
</figure>

## Le grand ménage

Maintenant, un agent reçoit un profil, qui dépend d’abord de son rôle et ensuite de son projet. L’idée, c’est de lui donner de quoi faire son travail et de s’arrêter là, donc celui qui relit une PR n’a pas la même trousse que celui qui l’écrit. Mes skills personnels restent dans mes sessions personnelles, et ceux qui servent à un seul projet vivent dans ce projet.

Sur les dernières sessions mesurées, un agent Claude de la factory démarre avec 5 à 11 skills, et un agent Codex est passé de 40 à 10 sur le projet d’infrastructure. Sa première requête est passée d’environ 26 000 à 20 000 tokens, sur une seule session mesurée. Mais un autre modèle Codex a connu la même baisse en gardant ses 40 skills, donc je ne vais pas m’attribuer la médaille. Cette requête contient aussi les instructions de l’outil lui-même, et là on ne m’a pas demandé mon avis.

## Une alerte quand ça regonfle

Faire le ménage une fois, je sais faire. Ce qui m’inquiète, c’est dans trois semaines, quand j’aurai testé quatre nouveaux trucs vus sur YouTube et oublié de les ranger.

J’ai donc ajouté une mesure. Un script lit les journaux que Claude, Codex et Pi écrivent sur ma machine, il relève pour chaque session le nombre de skills annoncés et la taille de la première requête, puis il envoie le tout dans mon [Langfuse local](/blog/observabilite-agents-langfuse-local/). Il n’envoie que des nombres et des noms, et le texte de mes conversations reste où il est.

Une grosse session de temps en temps, c’est la vie. Il attend donc d’en voir trois de suite nettement au-dessus du niveau habituel avant de signaler une dérive, et nettement, ça veut dire 25 % de plus, avec au moins trois skills ou 4 000 tokens d’écart. Il me prévient, et c’est moi qui décide quoi en faire.

En relisant cinq semaines d’historique, il a ressorti deux dérives. Un agent de relecture était passé de 4 à 40 skills début décembre. Et mon propre Claude était passé de 36 à 48 la veille de Noël, parce que j’avais installé un paquet de douze skills le jour même où j’écrivais l’outil pour surveiller ça. Autant dire que l’outil a trouvé un client à domicile.

## Et maintenant, est-ce qu’ils bossent mieux ?

Mes agents voyagent plus léger, et j’aimerais bien savoir si leurs PR sont meilleures. Pour ça il me faudra plus de recul, vu que les modèles ont changé en même temps que mon tri, et s’il y a du mieux, je ne saurai pas encore à qui dire merci. Je fais aussi attention à ne pas trop retirer, car un agent à qui il manque une règle utile va refaire, avec beaucoup d’enthousiasme, une erreur qu’on avait déjà corrigée.

Tu peux faire le test chez toi. Ouvre une session neuve, demande à ton outil la liste des skills et des connecteurs disponibles, et regarde lesquels tu as vraiment utilisés ce mois-ci. Pour ceux qui restent, demande-toi s’ils servent à tous tes projets. Quand la réponse est non, ils descendent dans le projet concerné. C’est comme ça que mes skills de compta ont quitté les sessions où j’écris du Rust, et je crois que ça arrange tout le monde.
