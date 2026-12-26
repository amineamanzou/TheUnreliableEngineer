---
title: "252 open threads, 4 archived: why I am moving to T3 Code"
locale: "en"
articleSlug: "workflow-agentic-t3code-en"
translationKey: "workflow-agentic-t3code"
publishedAt: "2027-02-04"
label: "Experiments / AI"
readTime: "5 min"
excerpt: "Chats, then agents in the terminal, then a software factory. At every step I gained time, and lost track of a few more conversations. How my agentic workflow evolved, and what I expect from T3 Code."
seoTitle: "My agentic workflow in 2026, and why I am moving to T3 Code"
seoDescription: "Claude Code, Codex, a software factory: how my agentic workflow evolved, why my threads overflow, and what I expect from T3 Code."
heroImage: "/blog/workflow-agentic-t3code/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt compares a wall of chat bubbles, under the number 252, with a tray holding four of them, under the number 4, above a tick, a moon and the words T3 CODE"
---

On Christmas Eve, I asked an agent to count what was lying around on my Mac, and the result stings a little. 252 Codex threads not archived, against 4 archived. 259 Git worktrees open, 64 of them for PRs that were already merged. Right. I have a software factory, observability on my agents, evaluations, and I do not know how to put away a finished conversation.

So let me tell you how my workflow with agents evolved in 2026, how I ended up losing the thread in the middle of my own threads, and why I am moving to T3 Code, an interface where a finished topic eventually clears off.

## How I got here

In January 2026, coding entirely with AI was, to me, vibe coding, and I have written about [how I changed my mind](/en/blog/bilan-experimentations-2026-en/). I got back into it for good in May with an agentic SRE project, and by June my agents were running more and more on my Mac, mostly Codex and Pi, with more and more autonomy. Since I still wanted to know what they were up to behind my back, I [set up a local Langfuse](/en/blog/observabilite-agents-langfuse-local-en/).

By autumn, I was tired of repeating the same rules from one project to the next, like a teacher at the start of the school year. So I built [my software factory](/en/blog/software-factory-travail-retire-en/), with agents that pick up a ticket, ship a PR and review each other’s work. That one I am keeping, because it really did take the repetition of process off my hands.

At every step, though, more things were moving in parallel, and there was still only one head to follow them. Mine, and it has not had an update.

## The dream of the single thread

I was hoping the factory would bring everything together in one conversation. One orchestrator, one thread, and me answering when I am needed. On paper it is beautiful.

In practice, it is tiring to follow. The orchestrator tells you about a migration, moves on to a fix in another project, then asks you again for approval on the first topic, which you have had plenty of time to forget. In the end I still jump from one topic to another, but now everything is mixed up in the same column, like a meeting where everyone talks at once.

On the app side, Codex and Claude give me the same trouble. When a topic is finished, the thread stays there. When I postpone it, it stays there too. After two weeks you cannot tell them apart.

## Two very simple actions

While trying to describe what I needed, I landed on two very simple actions: being able to say "this is done, put it away" and "not now, remind me later". We have had that in our email for years. In my agent tools, I was still doing both in my head, with the success you saw above.

I first looked at Orca, which interested me for running agents on another machine. At the time I compared, snoozing a topic was still an open PR there. I asked whether what I was missing could be scripted, and part of it could, but I was ending up with a second panel next to the first, and on top of that I had to keep up with a project that changes every day. For someone trying to have fewer things to watch, that is not a great start.

## Why T3 Code

[T3 Code](https://github.com/pingdotgg/t3code) is an open source interface, under the MIT licence, that drives the agents already installed on your machine, such as Claude Code, Codex or Pi, with the subscriptions you are already signed in to.

What convinced me is [the way it handles threads](https://github.com/pingdotgg/t3code/blob/main/docs/user/thread-sidebar.md). When a topic is finished, the thread moves to "Settled". It puts itself away as soon as its PR is merged or closed, or after seven days without activity, and a simple message reopens it. When I want to postpone a topic, I hit "Snooze", like an alarm clock on a Monday morning: it disappears until the date I chose, and it comes back sooner if the agent has a question or an error. And for the big pieces of work, a beta feature, to be enabled in the settings, keeps several threads of the same topic together, even across two projects or two machines.

Nearly everything here ends in a PR, so the tidying up should happen without my thinking about it. And that is all I ask of it.

<figure class="explanatory-diagram">
  <a href="/blog/workflow-agentic-t3code/thread-states-en.svg" title="Open the diagram full size"><img src="/blog/workflow-agentic-t3code/thread-states-en.svg" alt="Diagram: an active thread moves to Settled when its PR is merged, or to Snoozed when the topic is postponed, and returns to the active list if a message arrives, if the agent has a question, or on the chosen date" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Done or postponed: two states I used to track in my head.</figcaption>
</figure>

## Moving house in one go

I was advised to try it on a single project for a week. The advice is sensible, but with one project in T3 Code and nine elsewhere, I am mostly adding one more place to watch, and that is precisely what I want to get out of. So I am moving everything over in one go, and leaving my old threads behind, like the boxes nobody has opened since the last house move. If a topic matters, it has a PR or an issue. As for the rest, I do not think I would ever have gone back to it.

<figure class="explanatory-diagram">
  <img src="/blog/workflow-agentic-t3code/scene.webp" alt="Speech bubbles with three dots poke out of sealed, dusty moving boxes beneath a cobweb. In the next panel, a drawer slides shut on a bubble." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>I still have boxes waiting for a reply.</figcaption>
</figure>

I also took the nightly version, installed with Nix from GitHub. The project publishes several versions a day, so I pin mine and update it when I decide to, otherwise I am going to spend my mornings reading changelogs.

## What I still have to decide

My factory’s agents do not show up in T3 Code by themselves. So I have to choose which ones deserve a thread, and I would lean towards those waiting for a decision from me. I also need to enable worktree clean-up and give it a rule, otherwise the 64 from earlier will still be there next Christmas, with a few younger siblings.

For admin, accounting and everyday tasks, I am preparing another agent, [Hermes](https://github.com/NousResearch/hermes-agent), which will live on a separate machine, under its own account.

As I write this, on 25 December, T3 Code is installed, it sees both of my subscriptions, and moving my projects over is the next step. In a few weeks, I will repeat the Christmas Eve count, in T3 Code this time: how many threads open, how many put away, and how many worktrees for PRs that are already merged.
