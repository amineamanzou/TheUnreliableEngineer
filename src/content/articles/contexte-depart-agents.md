---
title: "Mes agents lisaient 40 modes d’emploi avant de commencer à travailler"
locale: "fr"
articleSlug: "contexte-depart-agents"
translationKey: "contexte-depart-agents"
publishedAt: "2027-01-28"
label: "Expérimentations / IA"
readTime: "4 min"
excerpt: "Quarante skills annoncés au départ, des règles chargées en double et des connecteurs personnels dans une session de code : ce que j’ai trouvé en mesurant ce que mes agents portent avant leur première action."
seoTitle: "Contexte des agents IA : mesurer ce qu’ils chargent au départ"
seoDescription: "40 skills annoncés, des instructions en double, 75 000 tokens avant de travailler : comment je mesure et je réduis le contexte de départ de mes agents."
heroImage: "/blog/contexte-depart-agents/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges se tient la tête à côté d’un terminal écrasé par une pile de fiches, d’une jauge dans le rouge et du nombre 40 barré, remplacé par 10"
---

J’ouvre une session, je demande une petite correction. Avant d’avoir lu ma phrase, l’agent a déjà reçu la liste de 48 skills. Un mode d’emploi pour ci, un mode d’emploi pour ça. Sur mon Claude personnel, cette première requête pèse environ 75 000 tokens.

Je le sais depuis que je le mesure.

## Un skill ne coûte rien, jusqu’au quarantième

Un skill, c’est un dossier avec des instructions que l’agent peut ouvrir quand il en a besoin. Au départ, il ne voit qu’un nom et une description. C’est léger, alors on en ajoute. Un pour la compta, un pour les réseaux sociaux, quinze pour OpenTelemetry.

Et comme je les installais au niveau de la machine, ils arrivaient partout. Mon agent qui corrige du CSS connaissait aussi le plan comptable.

## Ce que j’ai trouvé dans ma factory

J’ai déjà raconté [ma software factory](/blog/software-factory-travail-retire/), celle qui fait avancer mes projets à coups de PR. En décembre, j’ai regardé ce que ses agents recevaient réellement au lancement.

Côté Claude, chaque agent recevait les mêmes vingt skills, dont quinze pour OpenTelemetry, quel que soit le projet. À ça s’ajoutaient les skills fournis d’office et ceux de mon compte. Les instructions du projet étaient chargées deux fois. Et il lisait les règles du coordinateur, qui ne le concernent pas.

Côté Codex, c’était encore mieux : jusqu’à 41 skills, avec les connecteurs de mon compte ChatGPT personnel. Et aucun des skills de la factory. Il avait de quoi modifier mes documents Google, et rien sur la façon de livrer une PR chez moi.

Personne n’avait décidé ça. C’est arrivé par accumulation, une installation après l’autre.

<figure class="explanatory-diagram">
  <a href="/blog/contexte-depart-agents/starting-context-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/contexte-depart-agents/starting-context-fr.svg" alt="Schéma avant et après : avant, un agent de la factory reçoit une quarantaine de skills et des connecteurs personnels ; après, il reçoit le profil de son rôle et de son projet" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Le même agent, avant et après le tri.</figcaption>
</figure>

## Le tri

Un agent reçoit maintenant un profil. D’abord son rôle, ensuite son projet. Celui qui relit une PR n’a pas les outils de celui qui écrit. Les skills personnels restent dans mes sessions personnelles, et ceux qui ne servent qu’à un projet vivent dans ce projet.

Sur les dernières sessions mesurées, un agent Claude de la factory démarre avec 5 à 11 skills. Un agent Codex est passé de 40 à 10 sur le projet d’infrastructure, et sa première requête d’environ 26 000 à 20 000 tokens. Une seule session après le changement pour ce dernier chiffre, donc je le prends comme une indication.

Et je ne peux pas attribuer cette baisse au tri : un autre modèle Codex a connu la même début décembre, avec ses 40 skills. La première requête contient aussi les instructions de l’outil lui-même, et là je n’ai pas la main.

## Une alerte quand ça regonfle

Nettoyer une fois, je sais faire. Le problème, c’est dans trois semaines, quand j’aurai testé quatre nouveaux trucs vus sur YouTube.

J’ai donc ajouté une mesure. Un script lit les journaux que Claude, Codex et Pi écrivent sur ma machine, et relève deux chiffres par session : le nombre de skills annoncés et la taille de la première requête. Il n’envoie que des nombres et des noms dans mon [Langfuse local](/blog/observabilite-agents-langfuse-local/), jamais le texte.

Il signale une dérive après trois sessions de suite nettement au-dessus du niveau habituel : 25 % de plus, avec au moins trois skills ou 4 000 tokens d’écart. Une seule grosse session ne compte pas. Rien n’est bloqué, c’est un signal.

En relisant cinq semaines d’historique, il a ressorti deux dérives. Un agent de relecture passé de 4 à 40 skills début décembre. Et mon propre Claude, passé de 36 à 48 la veille de Noël. J’avais installé un paquet de douze skills le jour même où j’écrivais l’outil pour surveiller ça.

## Ce que je ne sais pas encore

Je n’ai pas prouvé que mes agents travaillent mieux depuis. J’ai moins de bruit au départ, c’est mesuré. Est-ce que les PR sont meilleures ? Je n’ai pas assez de recul, et les modèles ont changé en même temps.

Il y a aussi un risque dans l’autre sens. À trop retirer, un agent perd une règle utile et refait une erreur qu’on avait déjà corrigée.

## Fais le test sur ta machine

Ouvre une session neuve dans ton outil et demande la liste des skills et des connecteurs disponibles. Regarde ensuite ceux que tu as utilisés ce mois-ci.

Pour chaque skill qui reste, je pose la même question : est-ce qu’il sert à tous mes projets ? Si la réponse est non, il descend dans le projet concerné. C’est comme ça que mes skills de compta ont quitté les sessions où j’écris du Rust.
