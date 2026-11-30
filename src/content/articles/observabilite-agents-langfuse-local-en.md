---
title: "I set up a local Langfuse to observe my agents. I almost never open it."
locale: "en"
articleSlug: "observabilite-agents-langfuse-local-en"
translationKey: "observabilite-agents-langfuse-local"
publishedAt: "2027-01-07"
label: "Observability / Agents"
readTime: "7 min"
excerpt: "Since June 2026, my agents' traces have been landing in a Langfuse that runs on my Mac. The agents read them, not me. Here is what they find, what it does not measure and what it costs me."
seoTitle: "Agent observability: my local Langfuse"
seoDescription: "Field notes on a self-hosted Langfuse tracing Codex, Pi and Claude Code: trace reading delegated to agents, evaluations, limits and costs."
heroImage: "/blog/observabilite-agents-langfuse-local/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt holds the thread of a trace, next to a block of JSON and the score 24 out of 45."
---

I almost never open Langfuse. Yet it has been running on my Mac since June 2026, and every trace from my agents lands in it.

The agents read the traces and run the evaluations. I only step in through an agent. To me, that is what agent observability is: spend as little time as possible in front of a trace, and delegate the reading.

## Why I set this up in June

I wanted something precise. I work in observability, so I am well placed to understand what a trace is for.

I also follow the ClickHouse ecosystem, and [ClickHouse acquired Langfuse in January 2026](https://clickhouse.com/blog/clickhouse-acquires-langfuse-open-source-llm-observability). So I had already heard of it. And at a client, I watched the teams work on agentic topics with a Langfuse at hand. I told myself: let's go.

I wanted it local for two reasons. It is one less cost. And I stay sovereign over that data, so I can do what I want with it.

## What runs on my Mac

I set up the stack on 8 June 2026. It is a self-hosted [Langfuse](https://langfuse.com), started with Docker Compose in a Colima VM: the web interface, a worker, PostgreSQL, ClickHouse, Redis, MinIO, and an OpenTelemetry Collector in front.

Everything listens on the loopback interface only. Langfuse's product telemetry is switched off, and the images are pinned by version.

The collector sends traces to Langfuse over OTLP and keeps a local copy as JSONL files. Logs and metrics stay in files: Langfuse's OTLP endpoint only accepts traces.

## An agent trace does not read like a request

I had opened traces before, so the first agent trace did not surprise me much. What surprised me, as usual, was how hard it is to read, and how hard it is to get a complete trace. When you really try to get into it, it is an excess of JSON.

It is different from a trace that draws the path of a request through a system. Here you get loops, tool calls, and on [the SRE investigation agent I am experimenting with](/en/blog/timestral-opensre-observability/), LangChain and LangGraph components.

On my Claude and Codex traces the reading changes again, because it depends on how each vendor built its harness. On my machine, that gives three different hookups.

**Codex** goes through hooks. On each event of a turn, a script archives the raw payload to disk, then hand-builds a span, a log and a counter in OTLP, with no SDK. At the end of the turn, it re-reads the transcript to recover each command with its output, its exit code and its real start and end times.

**Pi** goes through a native extension. I had started with a wrapper around the agent, removed after a week.

**Claude Code** is only traced when my software factory launches it. The launcher turns on its native traces, still in beta, and sends them to a dedicated collector. That collector keeps only five span types and a closed list of attributes: the model, the effort, the tokens, the tool name, the decision, the status. It drops prompts, responses, paths and tool content.

My interactive Claude Code sessions are not instrumented at all.

<figure class="explanatory-diagram">
  <a href="/blog/observabilite-agents-langfuse-local/who-reads-traces-en.svg" aria-label="Open the full-size diagram"><img src="/blog/observabilite-agents-langfuse-local/who-reads-traces-en.svg" alt="Four-step diagram. Three agents, Codex, Pi and Claude Code, send their traces to an OpenTelemetry Collector, then to a local Langfuse. The traces are read by agents and by a judge. The decision stays with me" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Who reads my traces: agents, then me to decide.</figcaption>
</figure>

## What my agents found in there

**An agent that waits.** On one ticket, a Claude worker spent 44 minutes and 16 seconds interacting, including 20 minutes and 51 seconds waiting, for 29 permission requests. I no longer remember the exact context, and that kind of number does not surprise me. My reaction is always the same: I ask the agent to investigate why, then to try to fix it.

On that ticket, the breakdown was this: 17 minutes 49 came from 22 composed Bash commands, and 3 minutes 02 from seven screenshot reads in a temporary folder. No request was about the spec. The agent was waiting for permission to run checks, not to decide.

**A green tool call hiding a wrong decision.** On 21 November 2026, I ran twin sessions, with and without memory, on six scenarios. With memory, five correct actions out of six. Without, three out of six. On the failed case, the trace showed a successful call, with one item returned. Except it was the old value: the correction written just before had not come back. After fixing the reader, six out of six.

**Duplicate reads.** Replaying a comparison between two ways of handing work from one agent to another, I found two GitHub calls on one side, and fourteen on the other.

## The judge that reads for me

Traces are also the raw material for evaluations.

For the SRE investigation agent, I have nine scores per investigation. Six are mechanical, including the tool budget, citation integrity and trace completeness. Three deliberately stay "not evaluable" until I have a reference corpus: scope accuracy, diagnosis quality, recovery.

Since 22 November 2026, an evaluator has been running every two minutes on the final answers of the factory's agents. A judge reads the prompt and the final answer, then sets an instruction-following score. On its first pass, it flagged 208 seconds of waiting for a report approval. Confirmed findings go to a triage queue, with at most one ticket per day, and the decision stays human.

Everything is local, except that judge, which is a cloud model. So the prompt and the final answer go to it. Sending a fraction of my data does not bother me: I am not on sensitive projects, and I keep the option of switching the evaluator to a local model. When I plug in a cloud model, it is for comfort and speed.

## Noise is my trade

Someone who discovers observability through agents will tend to handle noise badly, and to let a lot of signals pile up.

As an SRE, I have experience with noise. Even when I go through an agent, I prompt to remove the excess, to question what already exists, and to find out whether a signal is relevant or not.

## What it does not measure

Codex hooks report neither tokens nor cost. When Langfuse shows a cost of zero, it means unknown, not zero.

Codex permission requests arrive as point-in-time events, with no duration. For waiting time, you have to cross the traces with the orchestrator's log. And that log does not see the waiting inside a conversation, when the agent asks me a question and I do not answer.

A 200 response from the collector does not prove the trace reached Langfuse. You have to re-read what was persisted before relying on it.

And it was not Langfuse that showed me the memory nobody was querying. It was an audit of Codex sessions, on 1 August 2026: 431,500 documents stored, and not one read call. Since 21 November, every call to my memory leaves its result in the trace.

## What it costs me

Migrating Langfuse from v3 to v4 gave me some trouble. The dependencies on my Mac are less up to date than those in my repositories, which go through Dependabot, and than those in my production. Without going into the details, there were issues around MinIO, Redis and a few others.

With the backups, the local data folder weighs 235 GB.

## When I open the interface anyway

The problem with Langfuse today is the excess of data, and an interface that is fairly hard to use.

What is cool is that the project has built quite a few things to make reading easier: [grouping traces by topic](https://langfuse.com/changelog/2026-11-24-topics), or [showing sessions as a conversation thread](https://langfuse.com/changelog/2026-10-13-redesigned-session-view). I have stayed with going through an agent.

On the other hand, when we are in an evaluation process with a client, we do open the trace and put it on the table. We look at how to version prompts in Langfuse, and how to [A/B test new prompts](https://langfuse.com/docs/prompt-management/features/a-b-testing), so they are not deployed overnight.

## If you are starting out

If you are starting out with agentic work, take an interest in agent observability. Look at solutions like Langfuse, [LangSmith](https://www.langchain.com/langsmith) or [Arize](https://arize.com), [acquired by Dynatrace in 2026](https://www.dynatrace.com/news/press-release/dynatrace-to-acquire-arize/): what they bring, and how salespeople sell them to companies. It is the best way to understand what they are for and to tell the offers apart, with their strengths and weaknesses.

But do not get too attached to the interface, and to digging around in it. A UI, today, is friction that pulls you out of your context.

The exception is a general dashboard. In my professional experience, it is quite useful to have a global view of the evaluation statistics, to see the overall progress, the agent's confidence and its improvement over time.

Digging through traces, on the other hand, is something we have to industrialise and hand to an LLM as judge.

You can always go and dig into one specific trace to detect a problem with a prompt, a skill or a tool. It makes sense when you are crafting a highly specialised agent, on a process you know well. It makes less sense for agentic coding, which calls a lot of tools and follows workflows that differ quite a bit from one project to the next.

And industrialising does not mean everything gets read. Of the 45 scores my judge set in one week, 24 are "undetermined".
