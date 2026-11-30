---
title: "Agent memory: what has to survive a conversation, and where to put it"
locale: "en"
articleSlug: "memoire-agent-conversation-en"
translationKey: "memoire-agent-conversation"
publishedAt: "2026-12-31"
label: "Experiments / SRE"
readTime: "7 min"
excerpt: "I was explaining my company to an agent for the tenth time. From Markdown files to the knowledge graph: what I tried, what never got used, and where to start."
seoTitle: "Agent memory: from the Markdown file to the knowledge graph"
seoDescription: "LLM Wiki, automatic capture into ChromaDB, PostgreSQL and the knowledge graph: what I tried for my agents’ memory, what was never queried, and four videos to get started."
heroImage: "/blog/memoire-agent-conversation/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt points a finger at his temple in front of three stacked Markdown files, an unplugged plug under the number 431 500, and a small graph with one green node and one red node"
---

I am in a chat, explaining my company to an agent for the tenth time: its context, its legal status, its administrative processes. And I realise all of that fits in a Markdown file, dropped in the project, that the next session can read on its own.

Everything starts there. Since then, I have tried several memories, and I kept one simple test: if you unplug your memory and your agent keeps working the same way, it was not doing anything.

## From one project to the next

You quickly end up with lots of .md files, or a docs folder in every project. Then you see that some information is common to all of them. The structure carrying these projects is always the same company. So my agent has no reason to drop my company’s context into the docs folder of each project. It has to put it somewhere else, and that is where you start looking at memories.

I call that a spatial memory: it serves from one project to the next.

## From one incident to the next

At a client, I worked on an SRE agent. It has to be able to investigate within the company’s topology, and it needs MCP servers to go and diagnose things and recommend a resolution to the person handling the incident ticket. That part is doable.

The trap is that incidents have patterns. A human thinks: I know this one, we solved it last week, it comes from that temporary problem. Several agents handling several tickets over ten days run into the same incident. Each one has to guess, in a not very deterministic way, that it is the same one, then run the same investigation again. With LLMs, the probability that they make the connection goes down as the number of incidents goes up.

So you add a layer, and you call it a memory. It lets the agent think: I saw this symptom last week in incident number 1090, I will compare its symptoms with those of the current incident.

That one is a temporal memory.

## The LLM Wiki, because it is the most accessible

The first system I set up, like everyone else, is [Andrej Karpathy’s LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). An index, .md files, and care about how they are written and indexed. You get a tree the agent can pick information from.

That does not solve the problem, though. On fine-grained topics, expert topics, an agent gets it wrong very easily because it searched in the wrong folder. It knows a disk incident is handled by looking at log rotation on a given platform. On another platform, log rotation may be forbidden. And it still takes the quote from platform 1 to apply the fix on platform 2.

## Why you end up with graphs

That is where you understand the point of a graph, and where you enter a field that goes beyond what I know: knowledge graphs.

The idea is simple to state. In a knowledge graph, the nodes are things, and the links between them have a name. Each fact is written as a triple, subject, relation, object: that is the model described in the [W3C RDF Primer](https://www.w3.org/TR/rdf11-primer/). “Log rotation, allowed on, platform 1” is one fact. “Log rotation, forbidden on, platform 2” is another. The agent can no longer mix them up, because the platform is part of the fact.

<figure class="explanatory-diagram">
  <a href="/blog/memoire-agent-conversation/wiki-or-graph-en.svg" aria-label="Open the diagram at full size"><img src="/blog/memoire-agent-conversation/wiki-or-graph-en.svg" alt="Diagram: on the left, a Markdown file from platform 1 says to check log rotation, and the agent applies the fix on platform 2 where it is forbidden; on the right, a graph links the disk incident to log rotation, allowed on platform 1 and forbidden on platform 2" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>The same fact, stored two ways.</figcaption>
</figure>

You still have to decide which types of things and which relations you are allowed to write. That is the ontology: the vocabulary you agree on before filling the graph. The reference definition is [Tom Gruber’s](https://tomgruber.org/writing/definition-of-ontology), and it dates from 1993.

None of this was born with LLMs. Google popularised the term in 2012 with [its Knowledge Graph](https://blog.google/products/search/introducing-knowledge-graph-things-not/) and a tagline, “things, not strings”. To go further, [the survey by Aidan Hogan and his co-authors](https://arxiv.org/abs/2003.02320) covers the whole subject.

## Memory Hub, for the more complex projects

That is when I started another project, Memory Hub, an advanced memory. For simple projects, where a basic memory is enough, I stay on the LLM Wiki. For more complex projects, I experiment with this system.

The memory lives in a PostgreSQL database. Agents never write to it directly: they go through an [MCP](https://modelcontextprotocol.io/) server, read a bounded context and submit proposals. Each fact keeps its source, the period during which it is true and the date it was recorded. A correction replaces the old version without erasing it. The memory is compartmentalised by domain and by confidentiality level. And the search indexes are rebuilt from the database.

I have not moved this project forward recently.

## The memory nobody queried

Before that, I had tried [MemPalace](https://github.com/MemPalace/mempalace), a project that plugs hooks into the agent to retain what you tell it, and stores all of it in a ChromaDB database. Since I have agent observability on my machine, I saw that the system was accumulating information without ever being queried. There was even a malfunction, and my agents’ behaviour did not change.

When I took inventory, on August 1, the database held 431,500 documents. The hooks had not written anything since July 9. In my session history, I found no search call at all. All the original sources still existed, so I deleted it.

The project is active, and I am only judging my own installation. What I kept from it is the unplug test.

## What Hermes and the providers do

Today, one of the most impressive memories is Hermes’s. What stands out in [its documentation](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory) is that it is small and bounded. Two files, MEMORY.md for the agent’s notes and USER.md for the user profile, limited to 2,200 and 1,375 characters, injected into the prompt at the start of every session. When it is full, the agent makes room itself. Procedures go into skills.

It is the opposite of my never-queried memory: the agent does not have to think of searching, its memory is already in front of it.

The other system that struck people was Claude Code’s, when its code leaked at the end of March. It showed [a three-tier memory](https://www.deeplearning.ai/the-batch/claude-codes-source-code-leaked-exposing-potential-future-features-kairos-and-autodream): an index that is always loaded and only contains pointers to Markdown files read on demand, and transcripts that are not loaded but can be searched. An index and Markdown files: not far from the LLM Wiki.

At OpenAI, the ChatGPT settings have [a Memory category](https://help.openai.com/en/articles/8590148-memory-faq). Everyone is building this on their own side.

## Permanent agents bring the topic back

With permanent agents going mainstream, Grok Bot, dots or Claude Duet, memory systems are coming back. We want a permanent agent to be proactive, to know my context and to remember it over the long term. So when a permanent agent is delivered with its harness, the memory layer comes by default.

That causes trouble, because people want to compartmentalise: keep private apart from work, one project apart from another. I saw a testimony from an [OpenBot](https://openbot.run) user: the tool was using their default Codex, not an independent instance, and it created noise in their memory. The Hermes documentation warns about the same risk: one agent per home directory, otherwise two agents write into the same memory.

These are engineering problems, and they will get settled as these products mature.

## Where to start

For now, I have no goal of building a memory: it is not my field. I am just trying to improve my agentic workflows.

To someone who wants to understand what a harness is, and the memory brick inside it, I recommend four videos:

- [Andrej Karpathy, “Software Is Changing (Again)”](https://www.youtube.com/watch?v=LCEmiRjPEtQ): the LLM seen as an operating system, with the context window as working memory.
- [Harrison Chase, of LangChain, at Sequoia](https://www.youtube.com/watch?v=vtugjs2chdA): why agents that hold up over time owe as much to the harness as to the model.
- [Charles Packer, of Letta and MemGPT](https://www.youtube.com/watch?v=E0k9Ppq6yXY): a full workshop on stateful agents and their memory blocks.
- [Stefania Druga, of Sakana AI](https://www.youtube.com/watch?v=R3-anFK1YM8): a memory measured on research agents, which only pays off on long tasks.

And before installing one more memory, I unplug the one I have, and I look at whether anything changes.
