---
title: "Un scan de sécurité a fait tomber une partie d’Azure"
locale: "fr"
articleSlug: "panne-azure-scan-securite"
translationKey: "panne-azure-scan-securite"
publishedAt: "2027-01-21"
label: "Incidents / Cloud"
readTime: "5 min"
excerpt: "Le 13 décembre 2026, un scan interne autorisé réveille un vieux bug dans l’agent présent sur les serveurs de stockage d’Azure. Ce qui m’intéresse, c’est la raison pour laquelle personne ne l’a déployé doucement."
seoTitle: "Panne Azure de décembre 2026 : le scan de sécurité en cause"
seoDescription: "Un scan de sécurité interne, un défaut dormant dans le Host Agent et une protection qui amplifie la panne : ce que je retiens du post-mortem Azure."
heroImage: "/blog/panne-azure-scan-securite/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges regarde son bipeur, à côté d’un faisceau qui balaie des serveurs marqués d’une croix rouge, d’une horloge à 17:20 et d’un bouclier vert qui devient une croix"
---

Le 13 décembre 2026, un scan de sécurité interne a fait tomber une partie du stockage d’Azure. Il était autorisé, il était lancé par les équipes de Microsoft, et il ne modifiait rien sur les machines. C’est un peu comme si le médecin du travail mettait une partie de l’entreprise en arrêt maladie rien qu’en prenant la tension.

[Le post-mortem de Microsoft](https://azure.status.microsoft/en-us/status/history/) (incident YG6T-SK8) est public, il est bien écrit, et j’ai une raison personnelle de le lire de près : je travaille sur la gestion d’agents déployés sur des flottes de machines, et cette panne passe exactement par là. Donc on va voir comment un simple scan a pu faire autant de dégâts, à quoi a ressemblé la soirée de l’astreinte, et ce que j’en retiens pour tous nos outils qui parlent à un parc entier d’un seul coup.

## Un bug qui dormait depuis le premier jour

Sur chaque serveur de stockage tourne un petit service de gestion, le Host Agent. Il avait un défaut depuis sa toute première version, et personne ne l’avait vu car rien ne le déclenchait. Et puis le scan est passé, il a réveillé la bête, et sur une partie des serveurs l’agent s’est arrêté.

Là, la plateforme a fait exactement ce qu’on lui a appris. Quand cet agent s’arrête sans prévenir, elle considère le serveur comme douteux et elle le sort du service, le temps de vérifier qu’il va bien. Pour une machine toute seule dans son coin, c’est une très bonne règle, on serait tous contents de l’avoir. Mais ce soir-là, elle s’est appliquée à beaucoup de machines en quelques heures, toutes sorties par précaution, un peu comme une infirmière scolaire qui renvoie chaque élève fiévreux à la maison, sans remarquer que la file fait le tour du bâtiment. Le scan, lui, s’est arrêté vers 18 h 25 UTC, en laissant derrière lui des agents instables.

<figure class="explanatory-diagram">
  <img src="/blog/panne-azure-scan-securite/scene.webp" alt="Des serveurs avec des thermomètres à la bouche font la queue autour d’une école. Sous une croix verte, un bras robotisé désigne la sortie au premier serveur." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>À ce rythme, même la sonnerie va rentrer chez elle.</figcaption>
</figure>

## La soirée de l’astreinte

L’impact commence à 17 h 20 UTC. La première alerte tombe cinq minutes plus tard, et à 17 h 31 le téléphone de l’astreinte sonne. À 19 h 15, l’équipe tient le mécanisme probable, et à 20 h 11 elle a validé la procédure de reprise sur quelques serveurs. On se dit que le plus dur est fait et qu’on va pouvoir dîner.

Bah non, car il faut maintenant passer cette procédure partout. À 23 h 46, un tiers des machines touchées est revenu. Il faut attendre 4 h 30 du matin pour en retrouver environ 99 %, et c’est seulement à 11 h 55 que Microsoft déclare tout le stockage disponible. Au final, comprendre le problème a pris environ deux heures, et réparer la flotte a mangé le reste de la nuit. J’ai une pensée pour ceux qui l’ont passée à regarder un pourcentage grimper.

<figure class="explanatory-diagram">
  <a href="/blog/panne-azure-scan-securite/outage-chain-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/panne-azure-scan-securite/outage-chain-fr.svg" alt="Schéma de la chaîne : un scan de sécurité autorisé déclenche un défaut ancien, l’agent de gestion s’arrête, la plateforme retire les serveurs par précaution, le stockage ne répond plus" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Quatre maillons, et chacun se défend quand on le regarde seul.</figcaption>
</figure>

Pendant ce temps, une vingtaine de services listés dans le rapport trinquent, dont les machines virtuelles, SQL Database, Cosmos DB et Key Vault. Microsoft compte 57 régions avec un impact, et jamais plus de 10 % des nœuds de stockage dans une même région. Dit comme ça, dix pour cent, ça a l’air d’une petite grippe. Après, si ton application avait besoin d’un des disques concernés, pour toi c’était 100 %.

## « T’inquiète, c’est juste de la lecture »

Microsoft a pourtant des règles de déploiement progressif : on commence petit, on regarde, et on élargit si tout va bien. Le scan est passé à côté parce qu’il était rangé dans la case évaluation de sécurité et qu’il ne modifiait pas l’infrastructure. Et franchement, je comprends le raisonnement, on se dit tous la même chose d’un outil d’inventaire ou d’une sonde. C’est de la lecture, qu’est-ce que tu veux qu’il arrive ?

Mais en envoyant la même lecture à toute une flotte en même temps, tu changes la charge et le comportement de tout ce qui écoute en face. Un agent qui reçoit une requête à laquelle il ne s’attend pas peut planter aussi bien qu’avec un nouveau binaire, et il peut le faire partout à la fois, en chœur. Du coup Microsoft a changé sa règle : les nouveaux scans de sécurité, y compris les prochaines exécutions de celui-là, sortiront progressivement.

## Le remède de cheval

L’autre chose que je retiens, c’est la protection elle-même. Mettre un serveur suspect de côté, c’est sain. Mais si tu les mets tous de côté sans te demander pourquoi ils sont si nombreux, c’est la protection qui finit par faire la panne.

On a la même chose à notre échelle. Typiquement, un healthcheck un peu trop strict qui retire toutes les instances derrière le load balancer, ou un redémarrage automatique qui tourne en boucle sur l’ensemble des pods. À mon avis, à partir d’un certain nombre, l’automatisme devrait lever le pied et appeler quelqu’un, parce qu’un humain, lui, va trouver bizarre que tout le parc tombe malade le même soir. De son côté, Microsoft annonce des changements de configuration pour la résilience, estimés à janvier 2027, et le correctif définitif de l’agent pour avril 2027.

## La liste que je ferais ce soir

Après cette lecture, je commencerais par chercher quels outils touchent toutes mes machines en même temps, sans passer par mon processus de déploiement. On pense assez vite au scanner de vulnérabilités et à l’agent d’inventaire. On pense un peu moins à la rotation des certificats, et encore moins au petit script de nettoyage du vendredi, celui que plus personne n’ose ouvrir et qui a pourtant les clés de toute la maison.

Pour chacun, je me demanderais si on peut d’abord le lancer sur 1 % du parc, histoire que la mauvaise surprise arrive en petit comité. Et je vérifierais que l’astreinte sait quand il tourne, ça coûte à peine un message. À 17 h 31, quand le téléphone sonne, savoir qu’un scan est en cours, ça te fait gagner un temps précieux.
