---
title: "GTA VI : je regarde le lancement côté astreinte, et côté facture"
locale: "fr"
articleSlug: "gta-vi-joueurs-finops"
translationKey: "gta-vi-joueurs-finops"
publishedAt: "2026-12-10"
label: "Expérimentations / SRE"
readTime: "6 min"
excerpt: "GTA VI est sorti le 19 novembre, et la panne dont tout le monde a parlé était chez Sony. Ce que j’en retiens côté dépendances, pic de trafic et coût par joueur."
seoTitle: "Lancement de GTA VI : la panne du PSN, le pic et la facture vus par un SRE"
seoDescription: "Le lancement de GTA VI vu côté exploitation : la panne du PlayStation Network la veille, les nouvelles tentatives au moment du pic, et pourquoi le coût par joueur se décide avant le jour J."
heroImage: "/blog/gta-vi-joueurs-finops/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges tend une liasse de billets devant une courbe de signalements qui grimpe à 8 900, le logo de GTA VI au-dessus d’une flèche de téléchargement marquée 212 et une frise du 18 au 19 novembre"
---

GTA VI est sorti le 19 novembre. Le lendemain, Take-Two annonçait [3,79 milliards de dollars de ventes sur la première journée](https://www.take2games.com/ir/news/grand-theft-auto-vi-shatters-entertainment-box-office-records), d’après ses propres estimations, et 32,5 millions d’exemplaires vendus avant même la sortie. Côté exploitation, la panne dont tout le monde a parlé n’était pas chez Rockstar. Elle était chez Sony, sur le PlayStation Network, quelques heures avant l’ouverture.

Je n’ai jamais travaillé dans l’industrie du jeu vidéo. J’ai fait du back-end de serious games dans une petite agence, pour des grands comptes, et entre ça et travailler chez Rockstar ou Ubisoft, il y a un gap. Je n’ai jamais écrit une boucle de jeu. La dernière fois que j’ai parlé de jeu ici, c’était pour [comparer l’observabilité à un deck tracker Hearthstone](/blog/observabilite-deck-tracker-developpeur/). Ce que je connais, ce sont les migrations critiques, les astreintes et le multi-région : je suis intervenu sur des clusters Kafka distribués entre EMEA, Amériques et APAC, dans des contextes où on fait du scaling, du load balancing et de la stratégie de déploiement. Mon avis, vu de là : un lancement de cette taille se joue chez les fournisseurs dont on dépend, et la facture se décide avant le jour J.

## Comme tout le monde, j’avais posé ma journée

Comme tout le monde, j’ai posé ma journée pour la sortie. Et comme tout le monde, j’ai lancé le téléchargement dès qu’il a été ouvert : [le préchargement a commencé le 10 novembre](https://support.rockstargames.com/articles/7nPqOA2uCbpEQHXx7KVrYd/grand-theft-auto-vi-pre-load-faq), neuf jours avant.

Pour moi, c’est le détail le plus important de ce lancement. Le jeu pèse jusqu’à 212 Go. Si chacun des 32,5 millions d’exemplaires vendus avant la sortie se télécharge une fois, ça fait près de 7 exaoctets à servir. Si tu ouvres le téléchargement à minuit le jour J, tes serveurs ne tiennent pas la charge. Et tu crées un sentiment d’injustice, parce que l’heure à laquelle chacun peut jouer dépend de sa connexion.

Le plus malin, c’est d’étaler le téléchargement dans le temps, quitte à donner à chacun une heure d’ouverture différente, comme un canary deployment. Sur PS5, le préchargement a ouvert à minuit heure locale, fuseau par fuseau. Sur Xbox, il a ouvert partout en même temps, à minuit GMT.

La sortie aussi s’est faite fuseau par fuseau, à minuit heure locale. Ça étale l’arrivée des joueurs, et il y a toujours des gens pour passer devant. On a vu des streamers [régler leur console sur la Nouvelle-Zélande](https://www.vice.com/en/article/gta-6-new-zealand-trick-xbox-ps5/), le premier pays à passer minuit, pour streamer le jeu en exclusivité sans attendre qu’il arrive dans leur région. Tout ça, je le rattache à ce que je connais : de la répartition de charge, et de la prévention.

## Ce qui s’est passé chez Sony

Le 18 novembre, vers 18 h GMT, [les signalements montaient sur Downdetector](https://www.ibtimes.co.uk/psn-sign-problems-before-gta-6-release-1833247) alors que la page de statut de PlayStation affichait encore, d’après IBTimes, tous les services au vert. Sony a reconnu la panne ensuite, sans en donner la cause.

Le 19, ça recommence. Le jeu ouvre aux États-Unis et, dix minutes plus tard, [les signalements dépassent 8 900](https://www.digit.in/news/gaming/playstation-down-again-thousands-of-users-report-server-connection-and-login-issues.html). Sony prévient que les joueurs peuvent avoir du mal à lancer des jeux, des applications ou des fonctions réseau, puis annonce que c’est réglé.

<figure class="explanatory-diagram">
  <a href="/blog/gta-vi-joueurs-finops/launch-timeline-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/gta-vi-joueurs-finops/launch-timeline-fr.svg" alt="Frise du lancement de GTA VI : 876 signalements sur le PlayStation Network le 18 novembre vers 18 h GMT, ouverture du jeu aux États-Unis le 19 à 5 h GMT, pic à plus de 8 900 signalements dix minutes plus tard, puis message de Sony, sans cause annoncée" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Les signalements côté PlayStation Network, d’après IBTimes et Digit. Heures GMT.</figcaption>
</figure>

Le détail qui me parle, c’est la page de statut en retard sur les utilisateurs. Un an plus tôt, jour pour jour, c’était Cloudflare : le 18 novembre 2025, [leur page de statut est tombée](https://blog.cloudflare.com/18-november-2025-outage/) en même temps que leur réseau. Une page de statut, je la consulte, mais je ne m’y fie pas.

## Ce que Rockstar ne contrôle pas

Sur console, Rockstar ne distribue pas son jeu tout seul. Il est [sorti sur PS5 et sur Xbox Series X|S](https://www.take2games.com/ir/news/rockstar-games-announces-grand-theft-auto-vi-now-available), et ce sont les boutiques de Sony et de Microsoft qui servent les fichiers, vérifient les licences et connectent les comptes.

Le piège, c’est de ne répéter que ce qu’on maîtrise. On teste ses propres services, et le soir de la sortie on découvre le reste de la chaîne. Cette fois, il fallait aussi [une mise à jour système de la PS5](https://www.dlcompare.com/gaming-news/gta-6-day-one-patch-two-silent-updates-and-a-psn-outage), sortie la veille, avant que le jeu accepte de démarrer.

Quand on dépend d’une plateforme comme ça, il faut savoir répondre vite à une question : est-ce que ça vient de chez nous ? Si le joueur n’arrive pas à se connecter au PSN, nos logs sont propres. Sa requête n’est jamais arrivée jusqu’à nous.

## Le pic, puis les nouvelles tentatives

La foule était annoncée. Un mois avant, [BambooHR mesurait près de 13 % de demandes de congés en plus](https://www.bamboohr.com/resources/data-at-work/data-stories/gta-pto) pour ce jeudi-là aux États-Unis, par rapport aux jeudis équivalents des années précédentes. Des gens qui, comme moi, posent leur journée pour appuyer sur le même bouton à la même heure.

Dans ces moments-là, le pic fait mal, et les nouvelles tentatives encore plus. Un joueur qui n’arrive pas à se connecter réessaie tout de suite, des millions de consoles font pareil, et un service qui redémarre reprend d’un coup tout le trafic accumulé. Les courbes s’affolent alors que le service est peut-être en train de repartir.

Dans mes labs, je monte en charge par paliers. Pour [mon benchmark de fleet management](/blog/opamp-fleet-management-benchmark/), ça donnait : 100 agents simulés, puis 250, 500, 1 000, 2 000 et 5 000. C’est une autre échelle, je ne compare pas. Mais c’est à chaque palier qu’on voit ce qui casse en premier.

## La facture

Les 7 exaoctets du téléchargement passent par les plateformes. Je n’ai pas le détail de leurs contrats, donc je m’arrête au calcul.

Ce que j’ai vu ailleurs, c’est ce qui arrive quand personne ne regarde ce chiffre. Pendant un audit chez un client, [il n’y avait pas de modèle pour refacturer la télémétrie en interne](/blog/opamp-fleet-management-governance/), et les équipes ne voyaient pas vraiment le coût de ce qu’elles produisaient. Dans ce cas-là, quand la facture explose, la réponse arrive vite : ce n’est pas notre problème, c’est celui de l’équipe observabilité.

Même sur mes labs, je reste frugal. Le cloud coûte cher, et le FinOps finit toujours par rappeler qui paie la note.

C’est ce que je recommande pour un lancement : un coût par unité servie, décidé avant. Le coût par téléchargement, le coût par heure de jeu, et ce que coûte la réserve qu’on garde pour le pic. La FinOps Foundation appelle ça [l’économie unitaire](https://www.finops.org/framework/capabilities/unit-economics/). Une réserve coûte de l’argent, mais elle se compare à ce que coûte une soirée de lancement ratée.

Chez Orange, pendant la migration de 30 millions de boîtes mail, je connaissais ce chiffre-là : un mois de retard dans le contrat, c’était un million d’euros facturé.
