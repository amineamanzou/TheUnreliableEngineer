---
title: "J’ai monté un Langfuse en local pour observer mes agents. Je ne l’ouvre presque jamais."
locale: "fr"
articleSlug: "observabilite-agents-langfuse-local"
translationKey: "observabilite-agents-langfuse-local"
publishedAt: "2027-01-07"
label: "Observabilité / Agents"
readTime: "7 min"
excerpt: "Depuis juin 2026, les traces de mes agents arrivent dans un Langfuse qui tourne sur mon Mac. Ce sont les agents qui les lisent, pas moi. Voilà ce qu’ils y trouvent, ce que ça ne mesure pas et ce que ça me coûte."
seoTitle: "Observabilité des agents : mon Langfuse en local"
seoDescription: "Retour d’expérience sur un Langfuse auto-hébergé pour tracer Codex, Pi et Claude Code : lecture des traces déléguée aux agents, évaluations, limites et coûts."
heroImage: "/blog/observabilite-agents-langfuse-local/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges tient le fil d’une trace, à côté d’un bloc de JSON et du score 24 sur 45."
---

Je n’ouvre presque jamais Langfuse. Pourtant il tourne sur mon Mac depuis juin 2026, et toutes les traces de mes agents arrivent dedans.

Ce sont les agents qui lisent les traces et qui passent les évaluations. Moi, je n’interviens que via un agent. Pour moi, l’observabilité des agents, c’est ça : passer le minimum de temps devant une trace, et déléguer sa lecture.

## Pourquoi j’ai monté ça en juin

Je voulais quelque chose de précis. Je suis dans l’observabilité, donc je suis bien placé pour comprendre à quoi sert une trace.

Je m’intéresse aussi à l’écosystème ClickHouse, et [ClickHouse a racheté Langfuse en janvier 2026](https://clickhouse.com/blog/clickhouse-acquires-langfuse-open-source-llm-observability). J’en avais donc déjà entendu parler. Et chez un client, je voyais les équipes travailler sur des sujets agentic avec un Langfuse sous la main. Je me suis dit : allons-y.

Je le voulais en local pour deux raisons. C’est un coût en moins. Et je reste souverain de ces données, donc je peux en faire ce que je veux.

## Ce qui tourne sur mon Mac

J’ai monté la stack le 8 juin 2026. C’est un [Langfuse](https://langfuse.com) auto-hébergé, lancé avec Docker Compose dans une VM Colima : l’interface web, un worker, PostgreSQL, ClickHouse, Redis, MinIO, et un OpenTelemetry Collector devant.

Tout écoute sur la boucle locale uniquement. La télémétrie produit de Langfuse est coupée, et les images sont épinglées par version.

Le collecteur envoie les traces à Langfuse en OTLP et en garde une copie locale en fichiers JSONL. Les logs et les métriques, eux, restent en fichiers : le point d’entrée OTLP de Langfuse n’accepte que les traces.

## Une trace d’agent ne se lit pas comme une requête

J’avais déjà ouvert des traces avant, donc la première trace d’agent ne m’a pas beaucoup surpris. Ce qui m’a surpris, comme d’habitude, c’est la difficulté de lecture, et la difficulté à avoir une trace complète. Quand on essaie vraiment de s’y mettre, c’est un excès de JSON.

C’est différent d’une trace qui dessine le trajet d’une requête dans un système. Ici on a des boucles, des tool calls, et sur [l’agent d’investigation SRE que j’expérimente](/blog/timestral-opensre-observability/), des composants LangChain et LangGraph.

Sur mes traces de Claude et de Codex, la lecture change encore, parce qu’elle dépend de la façon dont chaque éditeur a construit son harness. Chez moi, ça donne trois branchements différents.

**Codex** passe par des hooks. À chaque événement d’un tour, un script archive le payload brut sur disque, puis fabrique à la main un span, un log et un compteur en OTLP, sans SDK. À la fin du tour, il relit la transcription pour retrouver chaque commande avec sa sortie, son code de retour et ses vraies heures de début et de fin.

**Pi** passe par une extension native. J’avais commencé par un wrapper autour de l’agent, retiré au bout d’une semaine.

**Claude Code** n’est tracé que lorsqu’il est lancé par ma software factory. Le lanceur active ses traces natives, encore en bêta, et les envoie vers un collecteur dédié. Ce collecteur ne garde que cinq types de spans et une liste fermée d’attributs : le modèle, l’effort, les tokens, le nom de l’outil, la décision, le statut. Il écarte les prompts, les réponses, les chemins et le contenu des outils.

Mes sessions Claude Code interactives, elles, ne sont pas instrumentées du tout.

<figure class="explanatory-diagram">
  <a href="/blog/observabilite-agents-langfuse-local/who-reads-traces-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/observabilite-agents-langfuse-local/who-reads-traces-fr.svg" alt="Schéma en quatre étapes. Trois agents, Codex, Pi et Claude Code, envoient leurs traces à un collecteur OpenTelemetry, puis à Langfuse en local. Les traces sont lues par des agents et par un juge. La décision reste chez moi" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Qui lit mes traces : des agents, puis moi pour décider.</figcaption>
</figure>

## Ce que mes agents y ont trouvé

**Un agent qui attend.** Sur un ticket, un worker Claude a passé 44 minutes et 16 secondes en interaction, dont 20 minutes et 51 secondes à attendre, pour 29 demandes d’autorisation. Je ne me souviens plus du contexte exact, et ce genre de chiffre ne m’étonne pas. Ma réaction est toujours la même : je demande à l’agent d’enquêter sur le pourquoi, puis d’essayer d’y remédier.

Sur ce ticket, le détail donnait ceci : 17 minutes 49 venaient de 22 commandes Bash composées, et 3 minutes 02 de sept lectures de captures d’écran dans un dossier temporaire. Aucune demande ne portait sur la spec. L’agent attendait une autorisation pour lancer des vérifications, pas pour décider.

**Un appel d’outil vert qui cachait une mauvaise décision.** Le 21 novembre 2026, j’ai fait tourner des sessions jumelles, avec et sans mémoire, sur six scénarios. Avec mémoire, cinq actions correctes sur six. Sans, trois sur six. Sur le cas raté, la trace montrait un appel réussi, avec un élément retourné. Sauf que c’était l’ancienne valeur : la correction écrite juste avant n’était pas remontée. Après correction du lecteur, six sur six.

**Des lectures en double.** En rejouant une comparaison entre deux façons de passer la main entre agents, j’ai retrouvé deux appels à GitHub d’un côté, et quatorze de l’autre.

## Le juge qui lit à ma place

Les traces servent aussi de matière première à des évaluations.

Pour l’agent d’investigation SRE, j’ai neuf scores par investigation. Six sont mécaniques, dont le budget d’outils, l’intégrité des citations et la complétude de la trace. Trois restent volontairement « non évaluables » tant que je n’ai pas de corpus de référence : la justesse du périmètre, la qualité du diagnostic, la reprise.

Depuis le 22 novembre 2026, un évaluateur passe toutes les deux minutes sur les réponses finales des agents de la factory. Un juge lit le prompt et la réponse finale, puis pose un score de suivi des consignes. Dès son premier passage, il a relevé 208 secondes d’attente pour une approbation de rapport. Les constats confirmés partent dans une file de tri, avec au plus un ticket par jour, et la décision reste humaine.

Tout est local, sauf ce juge-là, qui est un modèle dans le cloud. Le prompt et la réponse finale partent donc chez lui. Envoyer une fraction de mes données ne me dérange pas : je ne suis pas sur des projets sensibles, et je garde le choix de basculer l’évaluateur sur un modèle local. Si je branche un modèle cloud, c’est pour le confort et la rapidité.

## Le bruit, c’est mon métier

Quelqu’un qui découvre l’observabilité avec les agents va avoir tendance à mal gérer le bruit, et à laisser s’accumuler beaucoup de signaux.

Dans ma position de SRE, j’ai une expérience du bruit. Même en passant par un agent, je prompte pour aller retirer l’excédent, pour remettre en cause l’existant, et pour savoir si un signal est pertinent ou pas.

## Ce que ça ne mesure pas

Les hooks Codex ne remontent ni tokens ni coût. Quand Langfuse affiche un coût nul, ça veut dire inconnu, pas zéro.

Les demandes de permission de Codex arrivent comme des événements ponctuels, sans durée. Pour le temps d’attente, il faut croiser les traces avec le journal de l’orchestrateur. Et ce journal ne voit pas l’attente en conversation, quand l’agent me pose une question et que je ne réponds pas.

Une réponse 200 du collecteur ne prouve pas que la trace est arrivée dans Langfuse. Il faut relire ce qui a été persisté avant de s’y fier.

Et ce n’est pas Langfuse qui m’a montré la mémoire que personne ne requêtait. C’est un audit des sessions Codex, le 1er août 2026 : 431 500 documents stockés, et aucun appel de lecture. Depuis le 21 novembre, chaque appel à ma mémoire laisse son résultat dans la trace.

## Ce que ça me coûte

La migration de Langfuse v3 à v4 m’a donné quelques difficultés. Les dépendances de mon Mac sont moins à jour que celles de mes dépôts, qui passent par Dependabot, et que celles de ma prod. Sans rentrer dans les détails, il y a eu des soucis du côté de MinIO, de Redis et de quelques autres.

Avec les sauvegardes, le dossier de données local pèse 235 Go.

## Quand j’ouvre quand même l’interface

Le problème de Langfuse aujourd’hui, c’est l’excès de données, et une interface assez difficile.

Ce qui est cool, c’est que le projet a développé pas mal de choses pour faciliter la lecture : [le regroupement des traces par thèmes](https://langfuse.com/changelog/2026-11-24-topics), ou [un affichage des sessions comme un fil de conversation](https://langfuse.com/changelog/2026-10-13-redesigned-session-view). Moi, j’en suis resté à l’interaction par agent.

Par contre, quand on est en processus d’évaluation avec un client, là on ouvre la trace et on l’expose. On regarde comment versionner les prompts dans Langfuse, et comment faire de [l’A/B testing sur les nouveaux prompts](https://langfuse.com/docs/prompt-management/features/a-b-testing), pour ne pas les déployer du jour au lendemain.

## Si tu démarres

Si tu démarres sur l’agentic, intéresse-toi à l’observabilité des agents. Regarde des solutions comme Langfuse, [LangSmith](https://www.langchain.com/langsmith) ou [Arize](https://arize.com), [racheté par Dynatrace en 2026](https://www.dynatrace.com/news/press-release/dynatrace-to-acquire-arize/) : ce qu’elles apportent, et comment les commerciaux les vendent aux boîtes. C’est le meilleur moyen de comprendre leur utilité et de différencier les offres, leurs forces et leurs faiblesses.

Par contre, ne reste pas trop attaché à l’interface et à la fouille dans cette interface. Une UI, aujourd’hui, c’est une friction qui te sort de ton contexte.

L’exception, c’est un dashboard général. Dans mon expérience pro, c’est assez utile d’avoir une vision globale sur les statistiques d’évaluation, pour voir la progression, la confiance de l’agent et son amélioration dans le temps.

La fouille de traces, elle, est quelque chose qu’on doit industrialiser et confier à un LLM as judge.

On peut toujours aller fouiller une trace précise pour détecter un problème de prompt, de skill ou de tool. Ça a du sens quand tu craftes un agent très spécialisé, sur un process que tu connais bien. Ça en a moins sur l’agentic coding, qui fait appel à beaucoup de tools et suit des workflows assez différents d’un projet à l’autre.

Et industrialiser ne veut pas dire que tout est lu. Sur les 45 scores posés par mon juge en une semaine, 24 sont « indéterminé ».
