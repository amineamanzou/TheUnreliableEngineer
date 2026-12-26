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

Tu montes une startup, ton premier client est une petite boutique en ligne, et son site rame. Alors tu poses une sonde, tu tires un câble vers un bloc qui compare les réponses à des seuils, et tu vois enfin où ça bouchonne. C’est le jeu que je développe depuis fin septembre. Et oui, brancher des pipelines d’observabilité, c’est déjà mon métier. Visiblement ça ne me suffisait pas.

Je te raconte d’où vient cette drôle d’idée, pourquoi j’ai refusé d’en faire une pizzeria, et ce que le premier playtest m’a appris, y compris sur mon propre vocabulaire.

## D’où ça sort

L’idée vient de deux jeux : [Upload Labs](https://store.steampowered.com/app/3606890/Upload_Labs/), pour les connexions qu’on construit soi-même et les données qu’on voit circuler, et [Sixty Four](https://store.steampowered.com/app/2659900/Sixty_Four/), pour les machines qu’on découvre petit à petit. Et vu de loin, mon métier ressemble beaucoup à ça. Des données arrivent de partout, on les filtre, on les trie, on en perd un peu en route, on paie trop cher, et un jour ça déborde, en général un vendredi à 17 h.

L’un de mes [deux paris pour 2027](https://amineamanzou.fr/blog/bilan-2026-chantiers-2027/), c’est de sortir plus de projets sans attendre qu’ils soient parfaits, et celui-là en fait partie.

## La version quatre fromages

Ma première étude était beaucoup trop sérieuse. Il y avait des ères technologiques, du CPU, du stockage, des IOPS et plusieurs monnaies. Bref, de quoi amuser une poignée de spécialistes de l’observabilité un dimanche de pluie, moi compris.

J’ai donc demandé plus léger, et on m’a proposé de tout transposer dans une pizzeria, avec des tickets de commande à trier. L’idée se défend, tout le monde comprend une pizza en retard, mais j’ai refusé. Je voulais garder une startup et des applications clientes : une boutique, un site de réservation, un jeu en ligne, avec des pages lentes et des paiements qui échouent. Ce décor est déjà drôle tout seul. Un client dont le site devient viral, surtout la page d’erreur, je n’ai pas besoin de lui mettre un tablier.

On a donc gardé le décor et retiré des couches de gestion, et quand un mot technique apparaît, son effet se voit à l’écran.

## Le filtre magique

La première version jouable est arrivée le 2 octobre, et dès le lendemain il fallait corriger un joli bug. En repassant les mêmes données dans un filtre, encore et encore, on les rétrécissait indéfiniment, comme un pull en laine à 60 degrés. Dans la vraie vie, un filtre qui a déjà jeté le bruit n’a plus rien à jeter au second passage. Dans mon jeu, c’était l’économie parfaite, et j’imagine assez bien quelques directions financières signer tout de suite.

<figure class="explanatory-diagram">
  <img src="/blog/jeu-pipelines-observabilite/scene.webp" alt="Dans une borne d’arcade, un entonnoir sur une conduite en boucle aspire la manche d’un pull rouge. Quatre tailles du même pull se succèdent, jusqu’à un pull minuscule tenu par une pince à linge." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>Le prochain passage, c’est pour habiller une puce.</figcaption>
</figure>

C’est ce que j’aime avec un moteur de simulation. Il t’oblige à écrire noir sur blanc des choses que tu croyais évidentes, et ensuite il applique tes oublis à la lettre, sans la moindre pitié.

<figure class="explanatory-diagram">
  <a href="/blog/jeu-pipelines-observabilite/pipeline-choices-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/jeu-pipelines-observabilite/pipeline-choices-fr.svg" alt="Schéma d’un pipeline de jeu : deux applications clientes envoient leurs messages vers un filtre et un routeur qui partagent une capacité limitée, avant l’analyse" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Deux clients se partagent une capacité limitée, et c’est à toi de choisir ce qu’on garde.</figcaption>
</figure>

## Ce que le playtest a cassé

Je me suis mis à la place d’un joueur, en notant ce qui coinçait. Le plaisir de construire était bien là, mais on pouvait se passer du filtre et du routeur, puisqu’il suffisait d’acheter plus de débit. C’est exactement ce que font certaines équipes avec leur facture d’observabilité. Par contre, dans un jeu, si la solution est toujours de sortir la carte bleue, on s’ennuie assez vite.

Maintenant, les pics de trafic mettent donc les clients en concurrence sur les mêmes tuyaux, et quand tu protèges le lancement de l’un, tu ralentis l’autre. Je continue à travailler là-dessus, pour que ces blocs deviennent vraiment nécessaires.

Il y avait aussi une alerte qui se déclenchait sans que rien ne l’indique à l’écran, et pour un jeu d’observabilité, avoue que c’est un comble. Et un bloc s’appelait « corrélation » alors qu’il assemblait des traces. Je me suis donc fait reprendre par mon propre jeu, sur un abus de langage que je reproche aux éditeurs.

## Ce qu’on trouve dans l’alpha

L’alpha contient quinze clients, vingt-quatre types de blocs et vingt-cinq recherches, du premier contrôle de disponibilité jusqu’à la réponse assistée par IA. On peut revendre sa plateforme et recommencer avec des bonus, et tout se joue en français et en anglais.

L’accès est encore fermé au public. Pour l’instant, l’équilibrage a été vérifié en simulation, par un joueur automatique qui connaît toutes les règles et qui ne s’ennuie jamais. Le public idéal, en somme, mais j’aimerais bien aussi l’avis de quelqu’un qui peut s’ennuyer.

## L’épreuve du feu

Au début du projet, j’ai écrit un critère : quelqu’un qui ne connaît pas l’observabilité doit pouvoir montrer où ça bloque, proposer une modification et prendre plaisir à voir le résultat. Je suis très mal placé pour passer ce test, vu que je connais la réponse avant de poser le premier bloc.

La prochaine étape, c’est donc de m’asseoir à côté de quelqu’un qui n’est pas du métier, de lui laisser la souris et de me taire. Et ça, je pense que ce sera la partie la plus difficile.
