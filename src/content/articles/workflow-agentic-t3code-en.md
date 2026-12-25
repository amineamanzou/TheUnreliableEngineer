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

On Christmas Eve, I asked an agent to count what was lying around on my Mac. 252 Codex threads not archived, against 4 archived. 259 open Git worktrees, 64 of them for PRs already merged.

I have a software factory, observability on my agents, evaluations. And I cannot put away a finished conversation.

## How I got here

In January 2026, coding entirely with AI was, to me, vibe coding. I have written about [that change of mind](/en/blog/bilan-experimentations-2026-en/). In May, with an agentic SRE project, I got back into it for good.

In June, my agents were running more and more on my Mac and becoming more autonomous, mostly Codex and Pi. I [set up a local Langfuse](/en/blog/observabilite-agents-langfuse-local-en/) to see what they were doing.

In the autumn, I was tired of repeating the same rules from one project to the next. I built [my software factory](/en/blog/software-factory-travail-retire-en/): agents that take a ticket, deliver a PR and review each other. That one I am keeping. It really did take the repetition of process off my hands.

At every step, the number of things moving in parallel went up. My ability to follow them did not.

## The promise of a single thread

I had hoped the factory would bring everything together in one conversation. One orchestrator, one thread, and me answering when I am needed.

In practice, following an orchestrator in a single thread is painful. It talks about a migration, then about a fix on another project, then asks me again for approval on the first topic. I still jump from one subject to another, except that now everything is mixed in the same column.

On the app side, Codex and Claude give me the same problem. A topic is finished and the thread stays there. A topic is postponed and it stays there too. After two weeks, the two look alike.

## What I was missing: two gestures

While trying to describe what I needed, I came down to two very simple gestures. "It is done, put it away." And "not now, remind me."

We have had that in our email for years. In my agent tools, I was doing both in my head.

I first looked at Orca, which interested me for running agents on another machine. At the time I compared them, snoozing a topic was still only an open PR there. I asked whether the missing behaviour could be scripted. Partly, yes, but I would have ended up with a second panel next to the first, and a project that changes every day to keep up with.

## Why T3 Code

[T3 Code](https://github.com/pingdotgg/t3code) is an open source interface, under the MIT licence, that drives the agents already installed on your machine: Claude Code, Codex, Pi and others. It uses the subscriptions you are already signed in to.

What decided me is in [its documentation on threads](https://github.com/pingdotgg/t3code/blob/main/docs/user/thread-sidebar.md):

- **Settle.** The topic is done. The thread puts itself away when its PR is merged or closed, or after seven days without activity. A message reopens it.
- **Snooze.** The topic is postponed. The thread disappears until a date, and comes back earlier if the agent has a question or an error.
- **Groups.** Several threads on the same topic stay together, even across two projects or two machines. This is still in beta, and you have to turn it on in the settings.

Closing is tied to the PR, and in my setup almost everything ends in a PR. That is the tidying I am hoping for.

<figure class="explanatory-diagram">
  <a href="/blog/workflow-agentic-t3code/thread-states-en.svg" aria-label="Open the diagram full size"><img src="/blog/workflow-agentic-t3code/thread-states-en.svg" alt="Diagram: an active thread moves to Settled when its PR is merged, or to Snoozed when the topic is postponed, and returns to the active list if a message arrives or the agent has a question" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Done or postponed: two states I used to track in my head.</figcaption>
</figure>

## I am moving everything, without the history

I was advised to try it on a single project for a week. That is reasonable, and I do not want it. With one project in T3 Code and nine elsewhere, I add one more place to watch, and I do not test the problem I have.

So I am moving all my usage at once, and I am not importing my old threads. If a topic matters, it has a PR or an issue. As for the rest, I think I would never have gone back to it.

I also picked the nightly version, installed with Nix from GitHub. The project publishes several versions a day. I pin mine and update it when I decide to.

## What T3 Code does not solve

My factory’s agents do not show up in it by themselves. I will have to decide which ones deserve a thread, and I lean towards only the cases that are waiting for my decision.

Worktree clean-up is off by default. I will have to choose a rule, or the 64 from earlier will stay there.

And I am keeping the rest separate. For admin, accounting and everyday tasks, I am preparing another agent, [Hermes](https://github.com/NousResearch/hermes-agent), on another machine. It does not need to talk to T3 Code. Those are two different needs.

## Where I am as I write this

I am writing this on 25 December. T3 Code is installed, it sees both my subscriptions, and I have not moved my projects over yet. So I have no usage report to sell you, only a reason to change.

In a few weeks, I will redo the Christmas Eve count, in T3 Code this time: how many threads open, how many put away, and how many worktrees for PRs already merged.
