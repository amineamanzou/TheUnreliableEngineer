---
title: "Je fabrique un jeu où tu construis des pipelines d’observabilité"
locale: "fr"
articleSlug: "jeu-pipelines-observabilite"
translationKey: "jeu-pipelines-observabilite"
publishedAt: "2027-02-18"
label: "Projets / Jeu vidéo"
readTime: "4 min"
excerpt: "Une startup, des applications clientes et des tuyaux à brancher. Pourquoi je fais un jeu avec mon métier, la version pizza que j’ai refusée, et ce que le premier playtest a cassé."
seoTitle: "Un jeu vidéo pour comprendre les pipelines d’observabilité"
seoDescription: "Je développe un jeu de construction de pipelines d’observabilité : les idées écartées, un bug de filtre infini et ce que le premier playtest m’a appris."
heroImage: "/blog/jeu-pipelines-observabilite/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges lève les poings sous une part de pizza barrée, à côté de blocs reliés par des câbles dont l’un déborde, et d’un bouton de lecture"
---

Tu montes une startup. Ton premier client est une petite boutique en ligne, et son site rame. Tu poses une sonde, tu tires un câble vers un bloc qui compare les réponses à des seuils, et tu vois enfin où ça bouchonne.

C’est le jeu que je développe depuis fin septembre. Ces tuyaux, dans mon métier, je les branche pour de vrai.

## D’où vient l’idée

De deux jeux. [Upload Labs](https://store.steampowered.com/app/3606890/Upload_Labs/) pour les connexions que l’on construit soi-même et les données qu’on voit circuler, [Sixty Four](https://store.steampowered.com/app/2659900/Sixty_Four/) pour les machines que l’on découvre petit à petit.

Et mon métier ressemble à ça, vu de loin. Des données arrivent, on les filtre, on les trie, on en perd, on paie trop cher, et un jour ça déborde.

L’un de mes [deux paris pour 2027](https://amineamanzou.fr/blog/bilan-2026-chantiers-2027/), c’est de sortir plus de projets, sans attendre qu’ils soient parfaits. Celui-là en fait partie.

## La version pizza

Ma première étude était trop sérieuse. Des ères technologiques, du CPU, du stockage, des IOPS, plusieurs monnaies. Un jeu pour spécialistes de l’observabilité.

J’ai demandé plus léger. On m’a proposé de tout transposer dans une pizzeria, avec des tickets de commande à trier. L’idée se défend, tout le monde comprend une pizza en retard.

J’ai refusé. Je voulais garder une startup et des applications : une boutique, un site de réservation, un jeu en ligne. Des pages lentes, des paiements qui échouent. Le vrai décor est déjà drôle. Un client dont le site devient viral, surtout la page d’erreur, je n’ai pas besoin de le déguiser en quatre fromages.

On a donc gardé le décor et retiré des couches de gestion. Quand un mot technique apparaît, son effet se voit à l’écran.

## Le filtre infini

La première version jouable est arrivée le 2 octobre. Le lendemain, il fallait déjà corriger un joli bug : en repassant les mêmes données dans un filtre, encore et encore, on les rétrécissait indéfiniment.

Dans la vraie vie, un filtre qui a déjà jeté le bruit n’a plus rien à jeter au second passage. Dans mon jeu, c’était l’économie parfaite. Un moteur de simulation t’oblige à écrire noir sur blanc des choses que tu croyais évidentes.

<figure class="explanatory-diagram">
  <a href="/blog/jeu-pipelines-observabilite/pipeline-choices-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/jeu-pipelines-observabilite/pipeline-choices-fr.svg" alt="Schéma d’un pipeline de jeu : deux applications clientes envoient leurs messages vers un filtre et un routeur qui partagent une capacité limitée, avant l’analyse" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Une capacité limitée, deux clients : il faut choisir ce qu’on garde.</figcaption>
</figure>

## Ce que le playtest a cassé

J’y ai joué comme un joueur, et noté ce qui coinçait. Le plaisir de construire était là. Le reste, moins.

On pouvait se passer du filtre et du routeur. Il suffisait d’acheter plus de débit. C’est exactement ce que font certaines équipes avec leur facture d’observabilité, sauf que dans un jeu, si la solution est toujours de payer, on s’ennuie.

Les pics de trafic mettent maintenant les clients en concurrence sur les mêmes tuyaux. Protéger le lancement de l’un ralentit l’autre. Rendre ces blocs vraiment nécessaires reste à travailler.

Une alerte se déclenchait sans que rien ne l’indique. Et un bloc s’appelait « corrélation » alors qu’il assemblait des traces. Je me suis fait reprendre par mon propre jeu sur un abus de langage que je reproche aux éditeurs.

## Ce qui existe aujourd’hui

L’alpha contient quinze clients, vingt-quatre types de blocs et vingt-cinq recherches, du premier contrôle de disponibilité à la réponse assistée par IA. On peut revendre sa plateforme et recommencer avec des bonus. Elle se joue en français et en anglais. L’accès n’est pas encore ouvert au public.

Je n’ai pas de date de sortie à annoncer. L’équilibrage a été vérifié par simulation, avec un joueur automatique qui connaît les règles. Ça ne dit rien du temps qu’un humain mettra, ni s’il s’amusera.

## Le seul test qui compte

J’ai écrit un critère au début du projet : quelqu’un qui ne connaît pas l’observabilité doit pouvoir montrer où ça bloque, proposer une modification et prendre plaisir à voir le résultat.

Moi, je ne peux pas passer ce test. Je connais la réponse avant de poser le premier bloc. La prochaine étape, c’est donc de m’asseoir à côté de quelqu’un qui n’est pas du métier, de lui laisser la souris et de me taire.
