---
title: "J’ai automatisé ma création de contenu : voilà où je garde la main"
locale: "fr"
articleSlug: "automatiser-contenu-garder-main"
translationKey: "automatiser-contenu-garder-main"
publishedAt: "2026-12-17"
label: "Expérimentations / SRE"
readTime: "5 min"
excerpt: "Du montage sur téléphone à une chaîne d’agents : ce que j’ai automatisé dans ma création de contenu, ce que je n’ai pas gardé, et pourquoi je reste devant la caméra."
seoTitle: "Automatiser sa création de contenu avec des agents : ce que je garde pour moi"
seoDescription: "Dix mois d’automatisation de ma création de contenu : un projet par tâche, le Content Lab, la review à la voix, et la règle que je garde, un humain devant la caméra."
heroImage: "/blog/automatiser-contenu-garder-main/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges lève la main pour dire stop devant une chaîne de trois étapes automatisées, une vidéo sous-titrée marquée 20 € et deux durées de montage, 1 h 30 et 20 minutes"
---

J’écris sur LinkedIn depuis au moins deux ans et demi. Petit à petit, j’ai commencé à utiliser l’IA, puis à générer des images avec Gemini, et c’est là que j’ai trouvé mon personnage.

Ensuite, un ami m’a convaincu de passer à la vidéo. Il savait que j’avais un savoir-faire que je n’exploitais pas. J’ai longtemps fait de la production vidéo pour les autres, rarement pour moi : en 2008, je suivais déjà les tutos d’Andrew Kramer sur Video Copilot, et j’ai démarré la prod vidéo en 2017. Je séparais la tech de la création vidéo. J’ai commencé à y réfléchir en novembre 2025, et je me suis lancé en février.

Mon avis, dix mois plus tard : automatise tout ce qui ne t’apporte pas de valeur, et garde la main sur ton processus de création, ce qui te distingue des autres créateurs.

## Tout part d’un abonnement à 20 €

Je me suis lancé pendant un mois très chargé en conférences. J’avais un format de review de conférences, sur le terrain, et j’étais tout le temps en déplacement. Je faisais mes montages sur mon téléphone, dans CapCut.

Un mois plus tard, l’application faisait payer les sous-titres automatiques. Moi, en tant qu’ingénieur, quand on me dit « tu vas payer 20 € pour avoir des sous-titres en bas de ta vidéo », je me dis que monter sur un téléphone n’est pas pratique, et qu’il va falloir step up. J’ai attaqué le sujet en mars.

## Un projet par tâche

Au début, c’étaient des projets séparés. Un projet pour les cuts, un pour la transcription et le sous-titrage, un pour l’illustration, et un dernier pour l’assemblage et la publication via [Postiz](https://postiz.com/).

J’avais même ma propre instance de Postiz, on-prem, hébergée sur mon serveur. J’ai fini par prendre leur abonnement cloud : obtenir les droits d’API chez Meta ou chez TikTok, c’est un enfer.

En chemin, ma vision a changé. Je cherchais un tooling pour automatiser mes montages, et je me suis retrouvé à construire une infrastructure pour tout le cycle de création. Le concept : supprimer le toil, garder le décisionnel. Ne plus se casser la tête sur une scène qu’on a oublié de couper, et se concentrer sur ce qu’on apporte vraiment : sa personnalité, sa créativité, ses choix. Puis les corrections et la direction artistique, ce qu’on ajuste sur le long terme.

<figure class="explanatory-diagram">
  <a href="/blog/automatiser-contenu-garder-main/who-does-what-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/automatiser-contenu-garder-main/who-does-what-fr.svg" alt="Schéma de la chaîne de contenu : la réflexion, le tournage et la review restent à moi ; les cuts, les sous-titres, l’illustration, l’assemblage et la publication sont faits par des agents" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Qui fait quoi dans ma chaîne de contenu.</figcaption>
</figure>

## Le Content Lab, rattrapé par les modèles

Ma première tentative de réunir tous ces outils, c’était un Content Lab. Les gens venaient sur ce lab, et ils interrogeaient un agent pour créer leur charte graphique, puis leur contenu.

Cette idée a perdu de son intérêt juste après l’été, quand les modèles ont pris un niveau. Des créateurs se sont mis à dire que faire du motion design ou du montage avec Claude et les nouveaux modèles, c’était devenu simple. Je suis d’accord. Mais from scratch, un modèle à qui tu donnes une vidéo à monter met entre 45 minutes et 1 h 30. Avec le tooling et les projets que j’ai mis en place, le montage sort en 20 minutes.

## Ce que je n’ai pas gardé

La génération de vidéo ne m’a pas emballé, et elle n’est pas restée dans mon workflow. L’outil que j’ai essayé a un marketing trop agressif pour moi, et je ne suis pas fan d’un abonnement dont les conditions changent après la signature.

Il y a un principe sur lequel je suis intransigeant : le créateur doit amener sa personnalité. Un contenu généré, monté et publié à 100 % par l’IA, je l’exclus. Il faut un human in the loop. Quelqu’un qui se pose devant sa caméra, qui exprime quelque chose, qui tourne plusieurs scènes, qui reprend à sa façon les idées qui sont dans les tendances. Le public s’attache à un humain et à une émotion.

## Ce que ça me coûte

Ma chaîne de création n’a pas à réinventer ni à recoder ses composants graphiques à chaque vidéo. Par essence, elle consomme peu de tokens : une vidéo me coûte quelques pour cent du quota hebdomadaire d’un abonnement à 100 €.

Un abonnement à 20 €, je pense que c’est juste-juste, surtout sur des semaines bien chargées, avec des variantes de contenu, des reels d’essai et des tests de format.

En temps, il me reste trois choses : la réflexion, le tournage et la review.

## La review, à la voix

C’est là qu’intervient mon système de review, et j’en ai fait une vidéo. Devant un agent, dans un chat, faire la review d’une vidéo est très difficile. Il faut lui écrire qu’à telle seconde, quand tu dis telle phrase, il a oublié tel truc.

J’ai donc construit une application, Media Review. Je regarde, je commente à la voix, et mon commentaire est rattaché automatiquement au timestamp. L’agent y accède par un MCP. Elle n’est pas encore publique. Elle fera partie de l’écosystème, et on pourra la brancher à son Claude, à son ChatGPT ou à ma future Content Factory.

## La suite : une Content Factory

Fin octobre, début novembre, je me suis intéressé aux Software Factory et aux agents permanents. Je me suis dit qu’il y avait quelque chose à faire : prendre les workflows d’une Software Factory et les reproduire dans une Content Factory. Par-dessus, un agent permanent sert de surcouche pour rendre le service accessible. Il est proactif : il vient relancer le créateur pour qu’il n’oublie pas de poster et de consacrer du temps d’attention à son média.

Si un freelance me demande demain s’il doit automatiser son contenu, ma réponse est oui, à 100 %.

La Content Factory, elle, reste à construire.
