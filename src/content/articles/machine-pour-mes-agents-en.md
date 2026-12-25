---
title: "I am giving my agents their own machine"
locale: "en"
articleSlug: "machine-pour-mes-agents-en"
translationKey: "machine-pour-mes-agents"
publishedAt: "2027-02-11"
label: "Experiments / Infra"
readTime: "4 min"
excerpt: "A 2019 MacBook Pro, NixOS and two agents with different rights. Before the disk was even wiped, review showed twice that my backup script could lie."
seoTitle: "An old MacBook on NixOS to run my AI agents"
seoDescription: "Recycling a 2019 MacBook Pro with NixOS for AI agents: the backup that lied, human approvals and a rule that protected nothing."
heroImage: "/blog/machine-pour-mes-agents/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt hugs a drive inside a lifebuoy, beside a laptop marked NIXOS and 2019 whose screen is split into two rooms, a terminal on one side and an invoice on the other"
---

I have a 16-inch MacBook Pro from 2019, with 32 GB of RAM. I want to give it a second life. My agents, meanwhile, run on my main Mac, next to my email, my keys and my documents.

I have already written about [what an agent can read on a developer’s machine](/en/blog/ai-agent-machine-access/). I figured it was time to give them their own.

## Why not macOS

The simplest option would be to keep macOS. The trouble is that this machine is an Intel Mac, and the tooling is leaving. Nixpkgs, which I use to describe my machines, [is dropping the platform](https://nixos.org/manual/nixpkgs/unstable/release-notes) and suggests looking at NixOS instead.

So I am going with NixOS. The whole machine fits in versioned files, and if I break it, I rebuild it.

Linux on these models is [a community effort](https://wiki.t2linux.org/state/), because of the T2 chip. Sleep is imperfect. For a computer that stays on with the lid closed, I will take it.

## The backup that lied

Before installing Linux, you have to wipe almost the whole disk. I am only keeping a small macOS partition for recovery. And before wiping, back up. I asked one agent to write the script, then another to review it.

The reviewer found that the first version could print "backup verified" when a file was unreadable or a key was missing. It could also leave secrets in clear text on the network drive.

We fix it. Second review, new case: the backup could still be wrongly validated in the folder where Notes, Mail and Messages live. Files that change while you copy them.

The current version starts from a frozen snapshot of the disk, compares every copied file with the original and refuses to validate at the slightest difference. I have not run it on the MacBook yet. Nothing had been wiped, so nothing was lost.

I am keeping that in mind, because the word "verified" was reassuring. Without the review, that is the message on which I would have wiped the disk.

## Two agents, two jobs

On this machine, I want two things.

On one side, development agents. I will drive them from my Mac with [T3 Code](/en/blog/workflow-agentic-t3code-en/), which can follow threads across several machines.

On the other, a permanent agent, [Hermes](https://hermes-agent.nousresearch.com/docs/), for admin, accounting and everyday tasks. It will not do development. It has its own Linux account and its own sign-ins.

The two do not talk to each other. An agent that sorts invoices has no business in my repositories, and the one that writes code does not need my invoices.

<figure class="explanatory-diagram">
  <a href="/blog/machine-pour-mes-agents/two-roles-en.svg" aria-label="Open the diagram full size"><img src="/blog/machine-pour-mes-agents/two-roles-en.svg" alt="Diagram of one machine with two separate spaces: development agents driven with T3 Code, and an admin agent with its own account, with human approvals still to be settled" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>One machine, two accounts, and no bridge between them.</figcaption>
</figure>

## A rule that protected nothing

For Hermes, I had one instruction: it does not send a message without my approval. The rule was written in the configuration, and the configuration was valid.

Except that it targeted a tool Hermes no longer provides. On review, we realised it could have sent a message without asking me anything. No error, no warning. A rule about a name that no longer exists makes no noise.

We fixed it, then checked by asking Hermes’ own checker what it would let through. If you write this kind of rule, test it with an action it should block.

## The price to pay

The corrected version went to the other extreme: almost every action waits for my approval. A scheduled task can read and summarise, and it stops there. I am not a fan. So I will loosen these approvals before installing it, and choose what it can do without asking.

Another constraint: the disk will be encrypted, since it will hold sign-ins to my subscriptions. After a restart, someone has to type a passphrase on the machine’s keyboard. For a server, that is annoying. For a laptop that can be stolen, it makes sense.

And one more machine adds no quota. The agents use the same subscriptions, just somewhere else.

## Where the work stands

I am writing this in late December. The plan and the script are ready; Hermes’ approvals still have to be settled. The MacBook has not been wiped yet. I do not know how hot it will run with its dedicated graphics card, or how the battery will behave when plugged in all the time.

Before wiping it, I still have to boot Linux from a USB stick to check the keyboard, the network and the disk. And to make a second copy of the backup, on another medium. Once the disk is wiped, the first would be the only one left.
