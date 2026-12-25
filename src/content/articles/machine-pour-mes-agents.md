---
title: "Je donne à mes agents leur propre machine"
locale: "fr"
articleSlug: "machine-pour-mes-agents"
translationKey: "machine-pour-mes-agents"
publishedAt: "2027-02-11"
label: "Expérimentations / Infra"
readTime: "4 min"
excerpt: "Un MacBook Pro de 2019, NixOS et deux agents avec des droits différents. Avant même d’effacer le disque, la relecture a montré deux fois que mon script de sauvegarde pouvait mentir."
seoTitle: "Un vieux MacBook sous NixOS pour faire tourner mes agents IA"
seoDescription: "Recycler un MacBook Pro 2019 sous NixOS pour des agents IA : la sauvegarde qui mentait, les accords humains et une règle qui ne protégeait rien."
heroImage: "/blog/machine-pour-mes-agents/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges serre un disque dans une bouée, à côté d’un portable marqué NIXOS et 2019 dont l’écran est séparé en deux pièces, un terminal d’un côté et une facture de l’autre"
---

J’ai un MacBook Pro 16 pouces de 2019, avec 32 Go de RAM. J’ai envie de lui donner une seconde vie. Mes agents, eux, tournent sur mon Mac principal, à côté de mes mails, de mes clés et de mes documents.

J’ai déjà écrit sur [ce qu’un agent peut lire sur une machine de développeur](/blog/ai-agent-machine-access/). Je me suis dit qu’il était temps de leur donner la leur.

## Pourquoi pas macOS

Le plus simple serait de garder macOS. Le souci, c’est que cette machine est un Mac Intel, et que l’outillage s’en va. Nixpkgs, que j’utilise pour décrire mes machines, [abandonne cette plateforme](https://nixos.org/manual/nixpkgs/unstable/release-notes) et suggère justement de regarder du côté de NixOS.

Je pars donc sur NixOS. Toute la machine tient dans des fichiers versionnés, et si je la casse, je la reconstruis.

Linux sur ces modèles, c’est [un travail de communauté](https://wiki.t2linux.org/state/), à cause de la puce T2. La mise en veille est imparfaite. Pour un ordinateur qui reste allumé capot fermé, je prends.

## La sauvegarde qui mentait

Avant d’installer Linux, il faut effacer presque tout le disque. Je garde seulement une petite partition macOS pour le dépannage. Et avant d’effacer, sauvegarder. J’ai demandé à un agent d’écrire le script, puis à un autre de le relire.

Le relecteur a trouvé que la première version pouvait afficher « sauvegarde vérifiée » alors qu’un fichier était illisible ou qu’une clé manquait. Elle pouvait aussi laisser des secrets en clair sur le disque réseau.

On corrige. Deuxième relecture, nouveau cas : la sauvegarde pouvait encore être validée à tort dans le dossier où vivent Notes, Mail et Messages. Des fichiers qui changent pendant qu’on les copie.

La version actuelle part d’un instantané figé du disque, compare chaque fichier copié à l’original et refuse de valider au moindre écart. Je ne l’ai pas encore lancée sur le MacBook. Rien n’avait été effacé, donc rien n’a été perdu.

Je garde ça en tête, parce que le message « vérifiée » était rassurant. Sans la relecture, c’est sur ce message que j’aurais effacé le disque.

## Deux agents, deux métiers

Sur cette machine, je veux deux choses.

D’un côté, des agents de développement. Je les piloterai depuis mon Mac avec [T3 Code](/blog/workflow-agentic-t3code/), qui sait suivre des threads sur plusieurs machines.

De l’autre, un agent permanent, [Hermes](https://hermes-agent.nousresearch.com/docs/), pour l’administratif, la compta et les tâches de tous les jours. Il ne fera pas de développement. Il a son propre compte Linux et ses propres connexions.

Les deux ne se parlent pas. Un agent qui trie des factures n’a rien à faire dans mes dépôts, et celui qui écrit du code n’a pas besoin de mes factures.

<figure class="explanatory-diagram">
  <a href="/blog/machine-pour-mes-agents/two-roles-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/machine-pour-mes-agents/two-roles-fr.svg" alt="Schéma d’une machine avec deux espaces séparés : les agents de développement pilotés avec T3 Code, et un agent administratif avec son propre compte, avec des accords humains encore à régler" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Une machine, deux comptes, et pas de passerelle entre les deux.</figcaption>
</figure>

## Une règle qui ne protégeait rien

Pour Hermes, j’avais une consigne : il n’envoie pas de message sans mon accord. La règle était écrite dans la configuration, et la configuration était valide.

Sauf qu’elle visait un outil que Hermes ne fournit plus. En relisant, on s’est rendu compte qu’il aurait pu envoyer un message sans rien me demander. Aucune erreur, aucun avertissement. Une règle qui porte sur un nom disparu, ça ne fait pas de bruit.

On a corrigé, puis vérifié en demandant au contrôleur de Hermes ce qu’il laisserait passer. Si tu écris ce genre de règle, teste-la avec une action qu’elle doit bloquer.

## Le prix à payer

La version corrigée est tombée dans l’excès inverse : presque chaque action attend mon accord. Une tâche planifiée peut lire et résumer, et elle s’arrête là. Je ne suis pas fan. Je vais donc alléger ces accords avant de l’installer, et choisir ce qu’il peut faire sans demander.

Autre contrainte : le disque sera chiffré, puisqu’il contiendra des connexions à mes abonnements. Après un redémarrage, il faudra taper une phrase de passe sur le clavier de la machine. Pour un serveur, c’est agaçant. Pour un ordinateur portable qui peut être volé, ça se défend.

Et une machine de plus n’ajoute pas de quota. Les agents consomment les mêmes abonnements, juste ailleurs.

## Où en est le chantier

J’écris ça fin décembre. Le plan et le script sont prêts, les accords de Hermes restent à régler. Le MacBook n’est pas encore effacé. Je ne sais pas comment il chauffera avec sa carte graphique dédiée, ni comment se comportera la batterie branchée en permanence.

Avant l’effacement, il me reste à démarrer Linux sur une clé USB pour vérifier le clavier, le réseau et le disque. Et à faire une deuxième copie de la sauvegarde, sur un autre support. Une fois le disque effacé, la première serait le seul exemplaire.
