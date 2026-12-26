---
title: "My agents were reading 40 manuals before starting work"
locale: "en"
articleSlug: "contexte-depart-agents-en"
translationKey: "contexte-depart-agents"
publishedAt: "2027-01-28"
label: "Experiments / AI"
readTime: "5 min"
excerpt: "Forty skills announced at launch, rules loaded twice and personal connectors in a coding session: what I found when I measured what my agents carry before their first action."
seoTitle: "AI agent context: measuring what agents load at startup"
seoDescription: "Up to 48 announced skills, duplicated instructions, a 75,000-token first request: how I measure and trim the starting context of my agents."
heroImage: "/blog/contexte-depart-agents/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt holds his head beside a terminal crushed by a stack of cards, a gauge in the red and the number 40 crossed out and replaced by 10"
---

I open a session, I ask for a tiny little fix, and before it has even read my sentence, the agent has already received the list of 48 skills. On my personal Claude, that first request weighs around 75,000 tokens. It is like asking someone to change a light bulb and making them read the manuals of every appliance in the house first, toaster included.

<figure class="explanatory-diagram">
  <img src="/blog/contexte-depart-agents/scene.webp" alt="A little robot pinned under a pile of illustrated manuals reaches toward a bulb with a broken filament. A red toaster sits on top of the stack." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>Hang on, there’s still the dryer manual.</figcaption>
</figure>

So today we are talking about starting context, meaning everything an agent packs in its suitcases before its first action. I will show you where it comes from, what I found when I measured it in my software factory, how I sorted it out, and the alert I set up so that it does not quietly put the weight back on.

## One skill weighs nothing, forty do

A skill is a folder of instructions the agent can open when it needs them. At first it only sees a name and a description, so it is light, and since it is light you add more without giving it much thought. You take one for accounting, one for social media, and then one morning you wake up with fifteen skills for OpenTelemetry.

And since I installed them at machine level, everybody got the benefit. My agent that fixes CSS therefore also knew the chart of accounts, and to my knowledge that has never helped anyone centre a div.

## What I found in the suitcases

I have already written about [my software factory](/en/blog/software-factory-travail-retire-en/), the one that moves my projects forward one PR at a time. In December, I wanted to see what its agents really received at launch, and it was quite a sight.

On the Claude side, every agent received the same twenty skills, including my famous fifteen for OpenTelemetry, whatever the project. On top of those came the built-in skills and the ones from my account. The project instructions were loaded twice, presumably to make sure it had understood, and it was even reading the coordinator’s rules, which are none of its business.

On the Codex side, it was even better. It had up to 41 skills, with the connectors of my personal ChatGPT account, and none of the factory’s skills. In short, it had what it needed to go and edit my Google documents, but nothing to explain how we ship a PR around here.

And the worst part is that nobody decided this. It happened little by little, one installation after another, like a garage you fill up while telling yourself you will sort it out in the spring.

<figure class="explanatory-diagram">
  <a href="/blog/contexte-depart-agents/starting-context-en.svg" title="Open the diagram full size"><img src="/blog/contexte-depart-agents/starting-context-en.svg" alt="Before and after diagram: before, a factory agent receives around forty skills and personal connectors; after, it receives the profile for its role and its project" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>The same agent, before and after sorting.</figcaption>
</figure>

## The big clean-up

Now an agent receives a profile, which depends first on its role and then on its project. The idea is to give it what it needs to do its job and stop there, so the one that reviews a PR does not carry the same toolkit as the one that writes it. My personal skills stay in my personal sessions, and those that serve a single project live in that project.

In the latest sessions measured, a Claude agent in the factory starts with 5 to 11 skills, and a Codex agent went from 40 to 10 on the infrastructure project. Its first request went from around 26,000 to 20,000 tokens, on a single measured session. But another Codex model saw the same drop while keeping its 40 skills, so I am not going to award myself the medal. That request also contains the instructions of the tool itself, and nobody asked for my opinion on those.

## An alert when it swells again

Cleaning up once, I can do. What worries me is three weeks from now, when I will have tried four new things seen on YouTube and forgotten to put them away.

So I added a measurement. A script reads the logs that Claude, Codex and Pi write on my machine, picks up the number of skills announced and the size of the first request for each session, then sends it all to my [local Langfuse](/en/blog/observabilite-agents-langfuse-local-en/). It only sends numbers and names, and the text of my conversations stays where it is.

One big session now and then is just life. So it waits to see three in a row clearly above the usual level before reporting a drift, and clearly means 25% more, with a gap of at least three skills or 4,000 tokens. It warns me, and I am the one who decides what to do about it.

Going back over five weeks of history, it brought up two drifts. A review agent had gone from 4 to 40 skills in early December. And my own Claude had gone from 36 to 48 on Christmas Eve, because I had installed a pack of twelve skills on the very day I was writing the tool to watch for that. You could say the tool found a customer right here.

## So, do they work any better?

My agents travel lighter, and I would really like to know whether their PRs are better. For that I will need more time, since the models changed at the same time as my clean-up, and if there is any improvement, I will not know whom to thank just yet. I am also careful not to remove too much, because an agent that is missing a useful rule will repeat, with great enthusiasm, a mistake we had already fixed.

You can run the test at home. Open a fresh session, ask your tool for the list of available skills and connectors, and look at which ones you have really used this month. For those that remain, ask yourself whether they serve all your projects. When the answer is no, they move down into the project concerned. That is how my accounting skills left the sessions where I write Rust, and I think everyone is happier for it.
