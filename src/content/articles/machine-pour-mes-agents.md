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
seoDescription: "Recycler un MacBook Pro 2019 sous NixOS pour des agents IA : la sauvegarde qui mentait, les accords humains et la règle qui visait un outil disparu."
heroImage: "/blog/machine-pour-mes-agents/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges serre un disque dans une bouée, à côté d’un portable marqué NIXOS et 2019 dont l’écran est séparé en deux pièces, un terminal d’un côté et une facture de l’autre"
---

J’ai un MacBook Pro 16 pouces de 2019, avec 32 Go de RAM, et j’ai envie de lui offrir une seconde vie. Mes agents, eux, vivent sur mon Mac principal, en colocation avec mes mails, mes clés et mes documents. J’ai déjà écrit sur [ce qu’un agent peut lire sur une machine de développeur](/blog/ai-agent-machine-access/), donc je me suis dit qu’il était temps de leur trouver un appart.

Je te raconte ce chantier depuis le début : pourquoi je passe ce Mac sous NixOS, comment un script de sauvegarde a failli me raconter des salades, et comment je sépare les agents qui écrivent du code de celui qui s’occupera de mes factures.

## Pourquoi NixOS

Le plus simple, ce serait de garder macOS. Mais cette machine est un Mac Intel, et l’outillage est en train de quitter le navire. Nixpkgs, que j’utilise pour décrire mes machines, [abandonne cette plateforme](https://nixos.org/manual/nixpkgs/unstable/release-notes) et suggère justement de regarder du côté de NixOS, alors autant suivre le conseil. Et puis toute la machine tient dans des fichiers versionnés, donc le jour où je la casse (je me connais), je la reconstruis.

À cause de la puce T2, faire tourner Linux sur ces modèles repose sur [un travail de communauté](https://wiki.t2linux.org/state/), et je tire mon chapeau à ceux qui s’y collent. La mise en veille reste imparfaite, mais pour un ordinateur qui va rester allumé capot fermé, l’insomnie c’est plutôt une qualité.

## La sauvegarde qui disait que tout allait bien

Avant d’installer Linux, il faut effacer presque tout le disque, en gardant juste une petite partition macOS pour le dépannage. Et avant d’effacer, il faut sauvegarder. J’ai donc demandé à un agent d’écrire le script, puis à un autre de le relire, et j’ai bien fait.

Le relecteur a trouvé que la première version pouvait afficher « sauvegarde vérifiée » alors qu’un fichier était illisible ou qu’une clé manquait. Elle pouvait aussi laisser des secrets en clair sur le disque réseau, histoire de compléter le tableau. On corrige, on relit, et là, nouveau cas : la sauvegarde pouvait encore être validée à tort dans le dossier où vivent Notes, Mail et Messages, car ces fichiers changent pendant qu’on les copie.

La version actuelle part d’un instantané figé du disque, compare chaque fichier copié à l’original et refuse de valider au moindre écart. Rien n’avait encore été effacé, donc rien n’a été perdu, mais ça fait quand même froid dans le dos. Sans cette relecture, j’aurais effacé le disque l’esprit tranquille, sur la parole d’un script.

## Deux agents, deux métiers

Sur cette machine, je veux d’abord des agents de développement, que je piloterai depuis mon Mac avec [T3 Code](/blog/workflow-agentic-t3code/), puisqu’il sait suivre des threads sur plusieurs machines. Je veux aussi un agent permanent, [Hermes](https://hermes-agent.nousresearch.com/docs/), pour l’administratif, la compta et les tâches de tous les jours, avec son propre compte Linux et ses propres connexions.

Chacun sa chambre, donc, et pas de porte entre les deux. Un agent qui trie des factures n’a rien à faire dans mes dépôts, et celui qui écrit du code peut très bien vivre sans connaître le montant de mon abonnement téléphonique.

<figure class="explanatory-diagram">
  <a href="/blog/machine-pour-mes-agents/two-roles-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/machine-pour-mes-agents/two-roles-fr.svg" alt="Schéma d’une machine avec deux espaces séparés : les agents de développement pilotés avec T3 Code, et un agent administratif avec son propre compte, avec des accords humains encore à régler" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Une seule machine, et un compte séparé pour chaque métier.</figcaption>
</figure>

## Le vigile devant la mauvaise porte

Pour Hermes, j’avais une consigne simple : il n’envoie pas de message sans mon accord. La règle était écrite dans la configuration, la configuration était valide, tout avait l’air en ordre. Et en relisant, on s’est rendu compte que cette règle visait un outil que Hermes ne fournit plus. En gros, j’avais posté un vigile devant une porte murée, pendant que l’entrée d’à côté restait grande ouverte. Il aurait pu envoyer un message sans rien me demander, et sans afficher la moindre erreur.

<figure class="explanatory-diagram">
  <img src="/blog/machine-pour-mes-agents/scene.webp" alt="Un robot vert monte la garde, bras croisés, devant une porte murée. Un avion en papier s’échappe par la porte ouverte juste à côté." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>Le vigile m’a dit que son côté était calme.</figcaption>
</figure>

On a corrigé, puis on a vérifié en demandant au contrôleur de Hermes ce qu’il laisserait passer. Si tu écris ce genre de règle, teste-la avec une action qu’elle doit bloquer, car une règle qui surveille un outil disparu ne viendra jamais te dire qu’elle s’ennuie.

## Trouver le bon dosage

Après, la version corrigée est tombée dans l’excès inverse, et maintenant presque chaque action attend mon accord. Une tâche planifiée peut lire et résumer, puis elle s’arrête là et elle m’attend, comme quelqu’un qui demanderait la permission pour chaque café. Je ne suis pas fan. Je vais donc alléger ces accords avant de l’installer, et choisir ce qu’il peut faire sans demander.

Le disque, lui, sera chiffré, vu qu’il contiendra des connexions à mes abonnements. Du coup, après un redémarrage, il faudra aller taper une phrase de passe sur le clavier de la machine. Pour un serveur c’est agaçant, mais pour un ordinateur portable qu’on peut embarquer sous le bras, ça se défend très bien. Quant au quota, il ne bouge pas : les agents consommeront les mêmes abonnements, juste depuis une autre pièce.

## Où en est le chantier

Au moment où j’écris, fin décembre, le plan est prêt, le script attend sa première exécution sur le MacBook, et il me reste à régler les accords de Hermes. Avant d’effacer quoi que ce soit, je vais démarrer Linux sur une clé USB pour vérifier le clavier, le réseau et le disque. Ensuite je ferai une deuxième copie de la sauvegarde sur un autre support, car une fois le disque effacé, la première serait le seul exemplaire, et j’ai déjà assez joué avec le feu.

Et là, je pourrai enfin voir comment ce MacBook chauffe avec sa carte graphique dédiée, et comment sa batterie supporte de rester branchée en permanence.
