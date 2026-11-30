---
title: "My software factory: what it really takes off my plate, and what it leaves me"
locale: "en"
articleSlug: "software-factory-travail-retire-en"
translationKey: "software-factory-travail-retire"
publishedAt: "2026-12-24"
label: "Experiments / SRE"
readTime: "8 min"
excerpt: "I have about ten projects, and agents waiting for my approvals. Why I built a solo developer’s software factory, what ships to production without me, and what comes back to me."
seoTitle: "A solo software factory: near the loop, not in the loop"
seoDescription: "Specs, a review between two models, evaluations, a budget of attempts: how I run a software factory across about ten projects, and what comes back to me."
heroImage: "/blog/software-factory-travail-retire/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt looks to the side, hands clasped, in front of ten project squares with four lit, a loop with a dot sitting right next to it, and three failed attempts followed by a pause sign"
---

I have about ten projects running in parallel, and I can only work on four or five at a time. Meanwhile, somewhere in a chat, an agent is waiting for yet another approval, for an action my processes already allow it to take.

I built a software factory to get that time back. My take: it takes the agent babysitting off my plate, and it leaves me two jobs, product engineer and AI engineer. I am no longer in the loop, I am near the loop.

## A trend that ends up sticking

I heard about software factories by following YouTube videos and conference talks. I also sometimes work from a salesperson’s office, and I sit in on interviews there: startups are looking for candidates who have already set up a PR-based software factory, so that POs only work through that interface.

I see it growing the way we saw OpenClaw grow. At first it was a security aberration, a trendy thing that buzzes and means nothing. And it ended up sticking, to the point that [cloud providers started selling it](https://www.theregister.com/2026/02/04/cloud_hosted_openclaw/). I applied the same reasoning to myself, with my ten projects.

## What I call a software factory

To me, it is the level above the agent harness: you take several agents and make them collaborate to ship features.

The work moves towards specifications. I spend time writing what I expect as a deliverable, so that the agent knows what it has to test and which behaviour it has to validate.

The agents also need the means to check their own work. In my setup, that goes through a review where two models argue, to catch what the executing model forgot. All these agents send their traces to an agent observability tool, which is used to run evaluations and spot the blocking points. If agents regularly wait because of a permission, the factory has to detect that drift and correct it.

In the end, the factory changes and rebuilds itself around what it observes in its evaluations. Put like that, it sounds like a utopia. It is the target.

## Two roles for me

The first is product engineer: telling the factory what my intent is, on the business side and on the feature side, and translating it in a way that is testable. The second is AI engineer: looking after the agents, their evaluation process, the detection of bad patterns and of blockages.

The factory is there for one thing only: taking the toil off me. There is no point in telling four agents in a row, in the same day, that they are allowed to rerun a review because a use case was not tested.

What is useful is for it to be able to do a canary deployment, go and look at the metrics in prod, then decide whether to roll out to all of production or roll back. All these mechanics have to be put in place. They are platform engineering mechanics, and platform engineering is a solved problem.

## The first version

I started from [Agent Orchestrator](https://github.com/OrchestratorInc/agent-orchestrator), an open source project available on GitHub. There were others, I took that one first. Around it, I built rules that only match my own workflow. I am almost sure it does not work in a company, where several people are involved: my factory is a solo dev’s factory.

In its most basic version, there were a lot of stops, no rules, and no evidence when the agents finished. The trap is to believe the goal is only to move a ticket or a PR forward. I also want control over the budget, over the number of attempts to resolve a PR, over the way it gets resolved, and over the skills the agents share.

Each agent profile has its role. The agent writing the specifications does not need access to production metrics. The agent running qualification tests in pre-prod needs those specifications, and it still needs them in prod to check that everything goes well.

## What I added: evaluations

Since then, I have mostly added evaluation, offline and online. To explain it in the most human way possible: you sit down in a meeting and study four cases where the agent stepped in. You look at its traces, the tools it called, the errors it raised, why it failed. You assess whether its intervention was relevant and concise, whether it was autonomous or failing. And you look for the root cause: a prompt to change, a skill, or a tool to improve.

## One thread per project, and one for the factory

At first, I believed in the utopia of managing my ten projects from a single thread. That is not what happens. I have one thread per project, in charge of following the PRs, their delivery, and the blocking points where I have to make a decision, because a human intervention condition was put there on purpose. My goal is not to be out of the loop either.

Above them, I have one more thread, to manage the factory and improve it. The field is experimental, so I consume content on YouTube. When an idea looks relevant, I put it in front of my agent: it checks the sources, it looks at whether others have tried it, and we try to integrate it. I do not know whether I am building a monster, oversized for my needs.

It adds a layer of abstraction between me and my projects, but I gain peace of mind. Before, when I came back to a project’s thread, I had to reread and get back into the context. The AI’s last message does not contain everything, so I scrolled back through the previous ones, or I asked it what we had done and what was still missing to close the thread. You sometimes come back to a project ten days later, because you also have a life outside, and that is when things get forgotten. A factory that tracks all of that as PRs, with a methodology, is better than sessions that get lost.

## Handing over the keys to production

What scared me was giving the agent the ability to ship to production. For now, I have no project where customers come in. I have one, small and family-run.

I had this idea that the human must stay at the centre of the review, and that is still the case in the industry. We gained velocity, we produce a lot of features, and the bottleneck remains one or two humans stepping in to approve a PR. I have already written that [review is the pressure point](/en/blog/ia-remplacer-developpeurs-taches/) in many teams. That bottleneck is giving way. It will move somewhere else, and we will tackle them one after the other, until human attention is concentrated on the one where we have value to add.

With a good methodology, rollbacks and observability opened up to the agents, I have fewer and fewer scruples about delegating that review. I also ask the agents to take screenshots and videos that illustrate the feature or the fix that was deployed. These reports are easier to digest than a PR full of code, and I can come back to them to decide whether we carry on or cancel the work.

## What leaves without me

Front-end PRs and fairly trivial features ship to production without me, as long as they are tested.

As soon as something is a matter of strategy, of a choice or of user comfort, the ticket moves to a blocked state and it comes back to me. Same for the budget: an agent is allowed a number of tries to settle a PR. If it goes over, the ticket is blocked, and I am the one who decides. Either I raise that number of attempts because the project is complex, or I increase it as an exception and we then go back to the initial budget.

<figure class="explanatory-diagram">
  <a href="/blog/software-factory-travail-retire/two-routes-en.svg" aria-label="Open the diagram at full size"><img src="/blog/software-factory-travail-retire/two-routes-en.svg" alt="Diagram of the factory’s two routes: a front-end PR or a trivial feature, once tested, ships to production without me; a strategy or user comfort choice, or an exceeded budget of attempts, blocks the ticket and sends it back to me for a decision" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>The two routes: what leaves without me, and what comes back to me.</figcaption>
</figure>

## What it costs me

I stay on the same subscription, a max plan with one provider. The velocity of my factory and of my software depends on that glass ceiling. If I see exceptional needs coming during the month, nothing stops me from taking a second one to top it up.

Let’s not hide it, this factory encouraged me to do it, and I took a second subscription. To have both a heavily subsidised subscription and several models to pit against each other in an adversarial review, you need two.

There are also paid software factories, which offer multi-model, but less subsidised. Warp is one of them, and its founder, Zach Lloyd, gave [a talk on the software factory](https://www.youtube.com/watch?v=0LeT996Hz3E). So is [Factory](https://factory.ai) with its Droids.

## Not the same pipeline everywhere

It runs on about ten projects, and it does not work the same way everywhere. On this site, a PR can be a blog article. I do not rerun tests and I do not ask for captures of the interface: I am not changing code, I am adding content. On a Mac or iOS app, CI/CD and qualification are different, with simulators and remote environments.

It is the same as platform engineering blueprints: projects do not look alike, and they do not all need the same ones.

## Not at my clients’ yet

With the kind of clients I have, I do not see this arriving there: regulation, governance, and a country where AI is still a touchy subject. In Europe, we regulate first and innovate afterwards. I have no startup clients.

I do see it, though, with freelancers I meet at conferences, in the agentic AI branch. The market is starting to ask for it.

## Should you get into it?

It depends on the profile. To an employee at a large company, in a stable environment, rewarded for their ability to deliver and their seniority, I say: you can wait a bit. To a freelancer who is in this agentic AI niche, and who wants to get ahead of what their future clients will ask for, I say go for it.

We saw it with permanent agents. We were all there making fun of OpenClaw, because security-wise it was a sieve. Then [Hermes](https://github.com/NousResearch/hermes-agent) arrived, with an agent that acquires skills and a very good memory system, and we started thinking: maybe I will put it on a Mac. After that, everything sped up. OpenClaw’s creator was hired by OpenAI. Grok Bot came out. So did [OpenBot](https://openbot.run), with an exceptional design and a way of tackling the problem that I really like. And the big providers got into it: Anthropic with Claude Duet, OpenAI with dots.

So I take innovation for what it is. Worst case, if it does not work, it has already improved my skills in evaluation and platform engineering.
