---
title: "Un scan de sécurité a fait tomber une partie d’Azure"
locale: "fr"
articleSlug: "panne-azure-scan-securite"
translationKey: "panne-azure-scan-securite"
publishedAt: "2027-01-21"
label: "Incidents / Cloud"
readTime: "4 min"
excerpt: "Le 13 décembre 2026, un scan interne autorisé réveille un vieux bug dans l’agent présent sur les serveurs de stockage d’Azure. Ce qui m’intéresse, c’est la raison pour laquelle personne ne l’a déployé doucement."
seoTitle: "Panne Azure de décembre 2026 : le scan de sécurité en cause"
seoDescription: "Un scan de sécurité interne, un défaut dormant dans le Host Agent et une protection qui amplifie la panne : ce que je retiens du post-mortem Azure."
heroImage: "/blog/panne-azure-scan-securite/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges regarde son bipeur, à côté d’un faisceau qui balaie des serveurs marqués d’une croix rouge, d’une horloge à 17:20 et d’un bouclier vert qui devient une croix"
---

Un scan de sécurité interne, autorisé, lancé par les équipes de Microsoft. Il ne modifie rien sur les machines. Et le 13 décembre 2026, il fait tomber une partie du stockage d’Azure.

[Le post-mortem de Microsoft](https://azure.status.microsoft/en-us/status/history/) (incident YG6T-SK8) est public, et il est bien écrit. J’ai une raison personnelle de le lire de près : je travaille sur la gestion d’agents déployés sur des flottes de machines, et cette panne passe exactement par là.

## Ce qui s’est passé

Sur chaque serveur de stockage tourne un petit service de gestion, le Host Agent. Il contenait un défaut depuis sa toute première version. Personne ne l’avait vu, parce que rien ne le déclenchait.

Le scan l’a déclenché. Sur une partie des serveurs, l’agent s’est arrêté.

La plateforme a alors fait ce pour quoi elle est conçue. Quand cet agent s’arrête sans prévenir, elle considère le serveur comme douteux et le retire du service, en attendant de vérifier qu’il va bien. Pour une machine isolée, c’est une très bonne règle. Là, elle s’est appliquée à beaucoup de machines en quelques heures. Le scan s’est arrêté vers 18 h 25 UTC, mais il avait laissé des agents instables derrière lui.

Les serveurs ont été sortis par précaution, en attendant d’être vérifiés.

<figure class="explanatory-diagram">
  <a href="/blog/panne-azure-scan-securite/outage-chain-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/panne-azure-scan-securite/outage-chain-fr.svg" alt="Schéma de la chaîne : un scan de sécurité autorisé déclenche un défaut ancien, l’agent de gestion s’arrête, la plateforme retire les serveurs par précaution, le stockage ne répond plus" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Quatre maillons, et aucun n’est absurde pris séparément.</figcaption>
</figure>

## La soirée, vue de l’astreinte

Les heures sont en UTC. L’impact commence à 17 h 20. La première alerte arrive cinq minutes plus tard, et l’astreinte est appelée à 17 h 31.

À 19 h 15, le mécanisme probable est identifié. À 20 h 11, la procédure de reprise est validée sur quelques serveurs. Ensuite il faut la passer partout. À 23 h 46, un tiers des machines touchées est revenu. Il faut attendre 4 h 30 pour en retrouver environ 99 %, et 11 h 55 pour que Microsoft déclare tout le stockage disponible.

Regarde la répartition. Comprendre a pris environ deux heures. Réparer la flotte a pris le reste de la nuit.

Pendant ce temps, une vingtaine de services listés dans le rapport sont touchés, dont les machines virtuelles, SQL Database, Cosmos DB et Key Vault. Microsoft compte 57 régions avec un impact, et jamais plus de 10 % des nœuds de stockage dans une même région. Dix pour cent, ça paraît peu, jusqu’à ce que ton application ait besoin d’un des disques concernés.

## « Ce n’est pas un déploiement »

Microsoft a des règles de déploiement progressif. On commence petit, on regarde, on élargit. Le scan n’y était pas soumis. Il était classé comme une évaluation de sécurité, et comme il ne modifie pas l’infrastructure, il est parti sans cette progressivité.

Je comprends le raisonnement. On peut se dire la même chose d’une lecture, d’un outil d’inventaire ou d’une sonde.

Le piège, c’est qu’une lecture envoyée à toute une flotte au même moment, c’est un changement de charge et de comportement pour tout ce qui l’écoute. Un agent qui reçoit une requête inattendue peut planter aussi bien qu’avec un nouveau binaire.

Microsoft a changé sa règle. Les nouveaux scans de sécurité, y compris les prochaines exécutions de celui-là, sortiront progressivement.

## Une protection qui frappe tout le monde

L’autre leçon est dans le mécanisme de sécurité. Sortir un serveur suspect, c’est sain. Sortir tous les serveurs suspects, sans se demander pourquoi ils sont si nombreux, ça devient la panne.

On retrouve ça dans des choses plus modestes. Un healthcheck trop strict qui retire toutes les instances derrière un load balancer. Un redémarrage automatique qui tourne en boucle sur l’ensemble des pods. À partir d’un certain nombre, il vaut mieux que l’automatisme s’arrête et appelle quelqu’un.

C’est mon avis, le rapport ne le formule pas comme ça. Microsoft annonce des changements de configuration pour la résilience, estimés à janvier 2027, et le correctif définitif de l’agent pour avril 2027.

## Ce que je regarde chez moi

Après cette lecture, je ferais une liste courte. Quels outils touchent toutes mes machines en même temps, sans passer par mon processus de déploiement ? Le scanner de vulnérabilités, l’agent d’inventaire, la rotation de certificats, le script de nettoyage du vendredi.

Puis, pour chacun, deux questions. Est-ce qu’on peut le lancer sur 1 % du parc d’abord ? Et est-ce que l’astreinte sait qu’il tourne ?

La seconde est la moins chère. À 17 h 31, quand le téléphone sonne, savoir qu’un scan vient de passer fait gagner du temps.
