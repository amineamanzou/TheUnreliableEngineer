---
title: "I am making a game where you build observability pipelines"
locale: "en"
articleSlug: "jeu-pipelines-observabilite-en"
translationKey: "jeu-pipelines-observabilite"
publishedAt: "2027-02-18"
label: "Projects / Video games"
readTime: "4 min"
excerpt: "A startup, client applications and pipes to connect. Why I am making a game out of my trade, the pizza version I turned down, and what the first playtest broke."
seoTitle: "A video game to understand observability pipelines"
seoDescription: "I am building a game about observability pipelines: the ideas I dropped, an infinite filter bug and what the first playtest taught me."
heroImage: "/blog/jeu-pipelines-observabilite/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt raises his fists below a crossed-out pizza slice, beside blocks linked by cables, one of them overflowing, and a play button"
---

You launch a startup, your first client is a small online shop, and its site is crawling. So you place a probe, you run a cable to a block that compares the responses with thresholds, and at last you see where it is clogged. That is the game I have been developing since late September. And yes, connecting observability pipelines is already my job. Apparently that was not enough for me.

Let me tell you where this odd idea comes from, why I refused to turn it into a pizzeria, and what the first playtest taught me, including about my own vocabulary.

## Where this comes from

The idea comes from two games: [Upload Labs](https://store.steampowered.com/app/3606890/Upload_Labs/), for the connections you build yourself and the data you see flowing, and [Sixty Four](https://store.steampowered.com/app/2659900/Sixty_Four/), for the machines you discover little by little. And seen from a distance, my trade looks a lot like that. Data comes in from everywhere, you filter it, you sort it, you lose a bit along the way, you pay too much, and one day it overflows, usually on a Friday at 5 pm.

One of my [two bets for 2027](https://amineamanzou.fr/en/blog/bilan-2026-chantiers-2027/) is to ship more projects without waiting for them to be perfect, and this is one of them.

## The four-cheese version

My first study was far too serious. It had technological eras, CPU, storage, IOPS and several currencies. In short, enough to amuse a handful of observability specialists on a rainy Sunday, myself included.

So I asked for something lighter, and the suggestion was to move everything into a pizzeria, with order tickets to sort. The idea holds up, everybody understands a late pizza, but I said no. I wanted to keep a startup and its clients’ applications: a shop, a booking site, an online game, with slow pages and failing payments. That setting is already funny by itself. A client whose site goes viral, mostly its error page, does not need me to put an apron on it.

So we kept the setting and removed layers of management, and when a technical word appears, you can see its effect on screen.

## The magic filter

The first playable version arrived on 2 October, and by the next day there was a lovely bug to fix. By running the same data through a filter, over and over, you could shrink it forever, like a wool jumper on a hot wash. In real life, a filter that has already thrown the noise away has nothing left to throw on the second pass. In my game, it was the perfect economy, and I can quite easily picture a few finance departments signing on the spot.

<figure class="explanatory-diagram">
  <img src="/blog/jeu-pipelines-observabilite/scene.webp" alt="Inside an arcade cabinet, a funnel on a looped pipe sucks in the sleeve of a red sweater. Four sizes of the same sweater progress down to a tiny one with a clothespin." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>One more pass and it’ll fit a flea.</figcaption>
</figure>

That is what I like about a simulation engine. It forces you to write down in black and white things you thought were obvious, and then it applies your omissions to the letter, without the slightest mercy.

<figure class="explanatory-diagram">
  <a href="/blog/jeu-pipelines-observabilite/pipeline-choices-en.svg" aria-label="Open the diagram full size"><img src="/blog/jeu-pipelines-observabilite/pipeline-choices-en.svg" alt="Diagram of a game pipeline: two client applications send their messages to a filter and a router that share limited capacity, before the analysis" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Two clients share limited capacity, and it is up to you to choose what to keep.</figcaption>
</figure>

## What the playtest broke

I put myself in a player’s shoes and wrote down whatever got in the way. The pleasure of building was there, but you could do without the filter and the router, since buying more throughput was enough. That is exactly what some teams do with their observability bill. In a game, though, if the answer is always to get the credit card out, you get bored rather quickly.

So traffic spikes now put clients in competition for the same pipes, and when you protect one client’s launch, you slow the other one down. I am still working on it, so that these blocks become truly necessary.

There was also an alert that fired without anything on screen to show it, and for an observability game, you have to admit that is a bit rich. And one block was called "correlation" when it was assembling traces. So I was corrected by my own game, on a misuse of language I hold against vendors.

## What is in the alpha

The alpha contains fifteen clients, twenty-four types of blocks and twenty-five research items, from the first availability check to the AI-assisted response. You can sell your platform and start again with bonuses, and everything can be played in French and in English.

Access is still closed to the public. For now, the balancing has been checked in simulation, by an automatic player that knows all the rules and never gets bored. The ideal audience, in short, but I would also like the opinion of someone who can get bored.

## The acid test

At the start of the project, I wrote down one criterion: someone who knows nothing about observability must be able to point at where it is stuck, suggest a change and enjoy seeing the result. I am in a very bad position to pass that test, since I know the answer before placing the first block.

So the next step is to sit down next to someone who is not in the trade, give them the mouse and keep quiet. And that, I think, will be the hardest part.
