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

You launch a startup. Your first client is a small online shop, and its site is slow. You place a probe, you run a cable to a block that checks the responses against thresholds, and you finally see where it clogs.

That is the game I have been building since late September. In my trade, I connect those pipes for real.

## Where the idea comes from

From two games. [Upload Labs](https://store.steampowered.com/app/3606890/Upload_Labs/) for the connections you build yourself and the data you watch flowing, [Sixty Four](https://store.steampowered.com/app/2659900/Sixty_Four/) for the machines you discover little by little.

And my trade looks like that, from a distance. Data comes in, you filter it, you sort it, you lose some, you pay too much, and one day it overflows.

One of my [two bets for 2027](https://amineamanzou.fr/en/blog/bilan-2026-chantiers-2027/) is to ship more projects, without waiting for them to be perfect. This one is part of it.

## The pizza version

My first study was too serious. Technological eras, CPU, storage, IOPS, several currencies. A game for observability specialists.

I asked for something lighter. The proposal that came back moved everything into a pizzeria, with order tickets to sort. The idea holds up; everyone understands a late pizza.

I said no. I wanted to keep a startup and its applications: a shop, a booking site, an online game. Slow pages, failed payments. The real setting is already funny. A client whose site goes viral, mostly its error page, does not need to be dressed up as a four-cheese.

So we kept the setting and removed layers of management. When a technical word appears, you see its effect on screen.

## The infinite filter

The first playable version arrived on 2 October. The next day, there was already a lovely bug to fix: by running the same data through a filter again and again, you shrank it forever.

In real life, a filter that has already thrown out the noise has nothing left to throw out on the second pass. In my game, it was the perfect economy. A simulation engine forces you to write down in black and white things you thought were obvious.

<figure class="explanatory-diagram">
  <a href="/blog/jeu-pipelines-observabilite/pipeline-choices-en.svg" aria-label="Open the diagram full size"><img src="/blog/jeu-pipelines-observabilite/pipeline-choices-en.svg" alt="Diagram of a game pipeline: two client applications send their messages to a filter and a router that share limited capacity, before the analysis" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Limited capacity, two clients: you have to choose what to keep.</figcaption>
</figure>

## What the playtest broke

I played it the way a player would, and noted what got stuck. The fun of building was there. The rest, less so.

You could do without the filter and the router. You only had to buy more throughput. That is exactly what some teams do with their observability bill, except that in a game, if the answer is always to pay, you get bored.

Traffic spikes now make clients compete for the same pipes. Protecting one client’s launch slows down another. Making those blocks truly necessary still needs work.

An alert went off without anything showing it. And a block was called "correlation" when it was assembling traces. I was corrected by my own game on a misuse of language I criticise vendors for.

## What exists today

The alpha contains fifteen clients, twenty-four types of blocks and twenty-five research items, from the first availability check to the AI-assisted response. You can sell your platform and start again with bonuses. It plays in French and in English. It is not open to the public yet.

I have no release date to announce. The balance was checked by simulation, with an automatic player that knows the rules. That says nothing about how long a human will take, or whether they will have fun.

## The only test that counts

I wrote down a criterion at the start of the project: someone who does not know observability must be able to show where it clogs, suggest a change and enjoy seeing the result.

I cannot take that test myself. I know the answer before I place the first block. So the next step is to sit next to someone from outside the trade, hand them the mouse and keep quiet.
