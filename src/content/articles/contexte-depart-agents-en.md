---
title: "My agents were reading 40 manuals before starting work"
locale: "en"
articleSlug: "contexte-depart-agents-en"
translationKey: "contexte-depart-agents"
publishedAt: "2027-01-28"
label: "Experiments / AI"
readTime: "4 min"
excerpt: "Forty skills announced at launch, rules loaded twice and personal connectors in a coding session: what I found when I measured what my agents carry before their first action."
seoTitle: "AI agent context: measuring what agents load at startup"
seoDescription: "40 announced skills, duplicated instructions, 75,000 tokens before any work: how I measure and trim the starting context of my agents."
heroImage: "/blog/contexte-depart-agents/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt holds his head beside a terminal crushed by a stack of cards, a gauge in the red and the number 40 crossed out and replaced by 10"
---

I open a session and ask for a small fix. Before it has read my sentence, the agent has already received a list of 48 skills. A manual for this, a manual for that. On my personal Claude, that first request weighs about 75,000 tokens.

I know because I now measure it.

## A skill costs nothing, until the fortieth

A skill is a folder of instructions the agent can open when it needs them. At the start, it only sees a name and a description. It is light, so you keep adding more. One for accounting, one for social media, fifteen for OpenTelemetry.

And since I installed them at machine level, they showed up everywhere. My agent fixing CSS also knew the French chart of accounts.

## What I found in my factory

I have already written about [my software factory](/en/blog/software-factory-travail-retire-en/), the one that moves my projects forward PR by PR. In December, I looked at what its agents actually received at launch.

On the Claude side, every agent received the same twenty skills, fifteen of them for OpenTelemetry, whatever the project. On top of that came the skills bundled with the tool and those from my account. The project’s instructions were loaded twice. And the agent read the coordinator’s rules, which are none of its business.

On the Codex side, it was even better: up to 41 skills, with the connectors from my personal ChatGPT account. And none of the factory’s own skills. It had what it needed to edit my Google documents, and nothing about how a PR gets delivered in my setup.

Nobody had decided this. It happened by accumulation, one install after another.

<figure class="explanatory-diagram">
  <a href="/blog/contexte-depart-agents/starting-context-en.svg" aria-label="Open the diagram full size"><img src="/blog/contexte-depart-agents/starting-context-en.svg" alt="Before and after diagram: before, a factory agent receives around forty skills and personal connectors; after, it receives the profile for its role and its project" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>The same agent, before and after sorting.</figcaption>
</figure>

## Sorting it out

An agent now receives a profile. Its role first, then its project. The one that reviews a PR does not get the tools of the one that writes it. Personal skills stay in my personal sessions, and those that serve a single project live in that project.

In the latest sessions I measured, a Claude agent from the factory starts with 5 to 11 skills. A Codex agent went from 40 to 10 on the infrastructure project, and its first request from about 26,000 to 20,000 tokens. That last figure comes from a single session after the change, so I treat it as an indication.

And I cannot credit the clean-up for that drop: another Codex model showed the same one in early December, with its 40 skills. The first request also contains the tool’s own instructions, and I have no control over those.

## An alert when it swells again

Cleaning up once, I can do. The trouble comes three weeks later, when I have tried four new things I saw on YouTube.

So I added a measurement. A script reads the logs that Claude, Codex and Pi write on my machine, and takes two figures per session: the number of announced skills and the size of the first request. It only sends numbers and names to my [local Langfuse](/en/blog/observabilite-agents-langfuse-local-en/), never the text.

It reports drift after three sessions in a row clearly above the usual level: 25% more, with a gap of at least three skills or 4,000 tokens. One big session on its own does not count. Nothing is blocked; it is a signal.

Going back over five weeks of history, it brought up two drifts. A review agent that went from 4 to 40 skills in early December. And my own Claude, from 36 to 48 on Christmas Eve. I had installed a pack of twelve skills on the very day I was writing the tool to watch for that.

## What I do not know yet

I have not proved that my agents work better since. There is less noise at the start, and that is measured. Are the PRs better? I do not have enough hindsight, and the models changed at the same time.

There is also a risk the other way. Trim too much, and an agent loses a useful rule and repeats a mistake we had already fixed.

## Try it on your machine

Open a fresh session in your tool and ask for the list of available skills and connectors. Then look at the ones you used this month.

For every skill that stays, I ask the same question: does it serve all my projects? If the answer is no, it moves down into the project concerned. That is how my accounting skills left the sessions where I write Rust.
