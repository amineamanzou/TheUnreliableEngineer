---
title: "Comment je me suis intéressé aux modèles audio derrière nos outils de réunion"
locale: "fr"
articleSlug: "suivi-reunion-modeles-audio"
translationKey: "suivi-reunion-modeles-audio"
publishedAt: "2026-12-03"
label: "Expérimentations / SRE"
readTime: "6 min"
excerpt: "Les notes automatiques de Meet et de Teams m’ont toujours intrigué. Pourquoi j’ai construit mon propre suivi de réunion en local, ce qui a cassé en route, et ce que je vise."
seoTitle: "Suivi de réunion en local : ce que j’ai appris des modèles audio"
seoDescription: "Transcription, séparation des voix, mémoire d’un call à l’autre : pourquoi j’ai construit mon propre outil de suivi de réunion en local, ce qui a cassé en route et ce qui manque encore."
heroImage: "/blog/suivi-reunion-modeles-audio/cover.webp"
heroImageAlt: "L’ingénieur en chemise à carreaux rouges tend l’oreille devant une forme d’onde marquée 38/38, deux bulles de dialogue numérotées 1 et 2 et une rangée de silhouettes dont une seule est allumée"
---

Les notes automatiques de réunion m’ont toujours intrigué : [Gemini qui transcrit et résume un Google Meet](https://support.google.com/meet/answer/14754931), [Copilot qui fait pareil dans Teams](https://support.microsoft.com/en-us/teams/copilot/catch-up-on-meetings-with-microsoft-365-copilot-in-teams). J’utilise celles de Gemini, parce qu’elles viennent out of the box. Dans mes pipelines d’acquisition, les gens prennent rendez-vous, ça arrive tout seul dans mon Google Calendar, et la transcription suit.

Le piège, c’est que chaque transcription vit seule. Il n’y a pas de mémoire partagée d’un call à l’autre, et quand je revois quelqu’un, c’est à moi de retrouver dans quel contexte on s’était parlé la dernière fois. Pour moi, ces solutions ne tirent pas profit de la donnée qu’elles captent, et elles n’ont aucun workflow agentic dans leur processus. En mai, j’ai commencé à construire mon propre suivi de réunion.

## Des calls simples, et pourtant

Les calls que je reçois, c’est du démarchage commercial, de l’étude de besoin, de la recommandation de profils quand je fais de l’apport d’affaires. On est loin de la réunion à six sur un sujet complexe. Même là, je perdais le fil d’un call à l’autre.

Il y avait aussi de la curiosité. Je voulais savoir comment ces modèles fonctionnent, où ils en sont, ce qui est sorti récemment, et voir ce que je pouvais apporter dans cette niche. Autour de moi, pas mal d’amis étaient déçus par ce qu’ils avaient essayé sur le marché, en boîtier physique comme en logiciel.

## Du dictaphone à trois applications

Au début, c’était un pipeline. J’enregistrais au dictaphone, j’envoyais le fichier sur mon Mac en AirDrop, et le Mac faisait le traitement audio : la transcription avec [Whisper](https://github.com/ml-explore/mlx-examples/tree/main/whisper), puis la séparation des voix avec [pyannote](https://github.com/pyannote/pyannote-audio) pour savoir qui parle quand. En juin, j’ai ajouté un dossier iCloud que le Mac relève toutes les cinq minutes. En août sont arrivées les applications natives, sur Mac, iPhone et Apple Watch.

Presque tout le code a été écrit par des agents de développement. Le dépôt compte plus de 1 700 commits, dont 664 sur le seul mois de septembre.

<figure class="explanatory-diagram">
  <a href="/blog/suivi-reunion-modeles-audio/where-it-runs-fr.svg" aria-label="Ouvrir le schéma en grand"><img src="/blog/suivi-reunion-modeles-audio/where-it-runs-fr.svg" alt="Schéma : l’iPhone et la montre captent le micro, le Mac fait la transcription, la séparation des voix et l’analyse en local, et le cloud reste une option sur invitation avec la clé de l’utilisateur" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Où tourne quoi dans mon outil aujourd’hui.</figcaption>
</figure>

## Transcrire, ce n’est pas converser

En mettant les mains dedans, j’ai compris que ce sont deux modèles qui font deux métiers. Le speech-to-text, Whisper chez moi, découpe l’audio en fenêtres de trente secondes, les transforme en spectrogramme, puis écrit le texte token après token, comme un LLM qui lirait du son à la place d’un prompt. Il ne sait pas qui parle.

Ça, c’est le travail de la séparation des voix, la diarization. Un autre modèle repère les moments où quelqu’un parle, calcule une empreinte de la voix sur chaque passage, puis regroupe les passages qui se ressemblent. Il ne comprend pas un mot de ce qui se dit, et il ne connaît aucun nom.

Les IA à qui on parle directement ne fonctionnent pas comme ça. Elles ont longtemps enchaîné trois étapes : du STT, un LLM, puis du TTS pour dire la réponse à voix haute. Chaque étape attend la précédente, et c’est trop lent pour une conversation. Aujourd’hui, on a des modèles qui parlent tout en écoutant. [Haru-4B](https://blog.higurashi.ai/melte/haru4b/), publié mi-novembre par higurashi, un lab japonais, traite en même temps la voix qui entre et celle qu’il produit, par tranches de 133 millisecondes.

Mon outil, lui, ne parle pas : il transcrit, il sépare les voix, et l’analyse vient après.

## Pas de bot dans la réunion

Voir un bot, ou trois, rejoindre un call, c’est devenu mal perçu. Beaucoup de logiciels proposent maintenant un agent discret, qui tourne en local et n’a pas besoin de se connecter à la réunion pour faire le travail. J’ai fait le même choix : l’outil n’écoute que le micro.

Tout le traitement reste sur mes appareils, avec un modèle Qwen pour l’analyse. J’ai la même règle pour mes mails : je refuse de les envoyer à un LLM dans le cloud.

L’autre choix, c’est que l’outil ne devine pas les noms. Tant que je n’ai pas confirmé moi-même qui est qui, un intervenant reste « Voix 1 » ou « Voix 2 ». En octobre, j’ai mesuré la reconnaissance vocale sur mes échantillons confirmés : la bonne personne arrivait en tête dans 38 essais sur 38. Avec le seuil que j’ai fixé, l’outil s’est quand même abstenu à chaque fois. Je préfère ça à un « je m’en occupe » attribué à la mauvaise personne.

## Ce qui a cassé en route

Le piège, c’est que j’ai d’abord construit un outil d’ingénieur. Fin juin, l’interface ressemblait encore à un cockpit de supervision. Elle me montrait où en était le pipeline, alors que je voulais savoir ce qui s’était dit et ce que je devais en faire.

À la même période, j’ai fait l’inventaire des 65 premières réunions traitées. Seules 4 avaient des décisions rattachées au passage qui les justifie. La transcription marchait, mais ce que je cherche quand je rouvre une réunion, qui a décidé quoi et ce que j’ai promis, n’y était pas.

Et le 13 septembre, après une mise à jour, j’ai ouvert l’application et la bibliothèque était vide. Les contrôles automatiques étaient passés, sur des données synthétiques. L’application cherchait ses données dans un nouveau dossier. Rien n’était perdu, mais il a fallu recopier 15 Go.

## Là où il m’a servi

L’outil m’a vraiment servi à une période où je remettais en cause ma façon de faire de l’acquisition : comment je me présente, comment ma séniorité est perçue, si mes interventions sont concises et efficaces.

Plusieurs fois, j’y suis revenu en branchant mon agent dessus avec un [MCP](https://modelcontextprotocol.io/), toujours mon agent local. Je lui demande à quel commercial j’ai promis de proposer tel candidat, quel profil je dois relancer pour le besoin de telle boîte, ou quel pourcentage du contrat d’apport d’affaires le freelance que je place a choisi de me reverser.

Ça sert aussi à revenir sur un échange pour comprendre le cheminement et repérer des patterns. La même phrase qui revient, mot pour mot, d’une conversation à l’autre, par exemple. Quand tu peux le vérifier, tu restes solide au lieu de douter de ta mémoire.

## Le potentiel est dans la donnée

Une fois ma propre solution construite, je l’ai généralisée, puis je l’ai mise face à ce qui existe. Fin novembre, j’ai passé le marché au banc d’essai : 47 offres et projets à l’inventaire, de l’open source, du payant, du freemium. Je voulais décrire l’expérience utilisateur, et repérer les éléments de valeur absents de ces solutions.

Si une organisation adopte une solution de suivi de réunion, ce qu’elle peut tirer de ses données est énorme. Sur un débat politique, on sait aujourd’hui mesurer qui a interrompu qui, le temps de parole de chacun, le débit de mots par seconde, et dessiner le graphe de qui parle à qui. De là, on devine les enjeux de pouvoir.

Quelqu’un qui arrive en réunion veut surtout ne pas perdre de temps : faire passer son message, s’organiser, repartir avec une liste de décisions, savoir qui a promis quoi, et enchaîner sur le vrai travail. Pas remettre une heure dans des rituels de méthode agile.

## Ce que je vise

Il y a ce mème du candidat en entretien, avec une IA qui lui souffle des notes et des astuces pendant le call. Pour moi, c’est une sorte de fantasme : un outil à l’écran qui t’assiste sans que tu lui parles. Tu restes concentré sur ta réunion, et il te sort la note ou la citation dont tu as besoin à ce moment-là.

Aujourd’hui, c’est encore moi qui vais poser la question. Je pense qu’on va vouloir que ce soit automatique : un agent permanent qui vient te dire « tu as une réunion dans dix minutes, elle revient toutes les semaines ou toutes les deux semaines, voilà le compte rendu de la dernière pour te préparer ».

Il fallait bien commencer par quelque chose. Pour l’instant, je suis le seul à m’en servir, et je n’ai rien vendu. En novembre, j’ai ouvert un environnement de production, avec un import par le cloud sur invitation, pour ceux qui acceptent d’y mettre leur propre clé de modèle.

L’assistant qui me souffle la bonne note pendant le call, lui, n’existe pas encore.
