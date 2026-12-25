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
seoDescription: "Recycling a 2019 MacBook Pro with NixOS for AI agents: the backup that lied, human approvals and the rule that targeted a tool that was gone."
heroImage: "/blog/machine-pour-mes-agents/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt hugs a drive inside a lifebuoy, beside a laptop marked NIXOS and 2019 whose screen is split into two rooms, a terminal on one side and an invoice on the other"
---

I have a 2019 16-inch MacBook Pro, with 32 GB of RAM, and I feel like giving it a second life. My agents, for their part, live on my main Mac, sharing a flat with my email, my keys and my documents. I have already written about [what an agent can read on a developer’s machine](/en/blog/ai-agent-machine-access/), so I figured it was time to find them a place of their own.

Let me tell you about this project from the beginning: why I am moving this Mac to NixOS, how a backup script nearly told me a tall story, and how I separate the agents that write code from the one that will look after my invoices.

## Why NixOS

The simplest option would be to keep macOS. But this machine is an Intel Mac, and the tooling is jumping ship. Nixpkgs, which I use to describe my machines, [is dropping the platform](https://nixos.org/manual/nixpkgs/unstable/release-notes) and happens to suggest looking at NixOS, so I may as well take the advice. Besides, the whole machine fits in versioned files, so the day I break it (I know myself), I rebuild it.

Because of the T2 chip, running Linux on these models relies on [a community effort](https://wiki.t2linux.org/state/), and I take my hat off to the people behind it. Sleep remains imperfect, but for a computer that will stay on with its lid closed, insomnia is actually a plus.

## The backup that said all was well

Before installing Linux, you have to wipe almost the whole disk, keeping just a small macOS partition for recovery. And before wiping, you have to back up. So I asked one agent to write the script, then another to review it, and I am glad I did.

The reviewer found that the first version could print "backup verified" when a file was unreadable or a key was missing. It could also leave secrets in clear text on the network drive, to complete the picture. We fixed it, reviewed it again, and found another case: the backup could still be wrongly validated in the folder where Notes, Mail and Messages live, because those files change while you are copying them.

The current version starts from a frozen snapshot of the disk, compares every copied file with the original and refuses to validate at the slightest difference. Nothing had been wiped yet, so nothing was lost, but it still sends a shiver down my spine. Without that review, I would have wiped the disk without a second thought, on the word of a script.

## Two agents, two jobs

On this machine, I first want development agents, which I will drive from my Mac with [T3 Code](/en/blog/workflow-agentic-t3code-en/), since it can follow threads across several machines. I also want a permanent agent, [Hermes](https://hermes-agent.nousresearch.com/docs/), for admin, accounting and everyday tasks, with its own Linux account and its own sign-ins.

Separate bedrooms, then, and no door between the two. An agent that sorts invoices has no business in my repositories, and the one that writes code can live perfectly well without knowing how much I pay for my phone plan.

<figure class="explanatory-diagram">
  <a href="/blog/machine-pour-mes-agents/two-roles-en.svg" aria-label="Open the diagram full size"><img src="/blog/machine-pour-mes-agents/two-roles-en.svg" alt="Diagram of one machine with two separate spaces: development agents driven with T3 Code, and an admin agent with its own account, with human approvals still to be settled" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>A single machine, and a separate account for each job.</figcaption>
</figure>

## The guard at the wrong door

For Hermes, I had one simple instruction: it does not send a message without my approval. The rule was written in the configuration, the configuration was valid, everything looked in order. And on review, we realised that this rule targeted a tool Hermes no longer provides. In short, I had posted a guard in front of a bricked-up door, while the entrance next to it stood wide open. It could have sent a message without asking me anything, and without showing the slightest error.

<figure class="explanatory-diagram">
  <img src="/blog/machine-pour-mes-agents/scene.webp" alt="A green robot stands guard with folded arms in front of a bricked-up door. A paper plane flies out of the open doorway beside it." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>The guard said everything was quiet on his side.</figcaption>
</figure>

We fixed it, then checked by asking Hermes’ own checker what it would let through. If you write this kind of rule, test it with an action it should block, because a rule watching over a tool that is gone will never come and tell you it is bored.

## Finding the right dose

After that, the corrected version went to the other extreme, and now almost every action waits for my approval. A scheduled task can read and summarise, then it stops there and waits for me, like someone asking permission for every coffee. I am not a fan. So I am going to loosen these approvals before installing it, and choose what it can do without asking.

The disk will be encrypted, since it will hold sign-ins to my subscriptions. So after a restart, someone will have to go and type a passphrase on the machine’s keyboard. For a server that is annoying, but for a laptop that can walk off under someone’s arm, it makes a lot of sense. As for the quota, it stays the same: the agents will use the same subscriptions, just from another room.

## Where the work stands

As I write this, in late December, the plan is ready, the script is waiting for its first run on the MacBook, and I still have to settle Hermes’ approvals. Before wiping anything, I am going to boot Linux from a USB stick to check the keyboard, the network and the disk. Then I will make a second copy of the backup on another medium, because once the disk is wiped, the first would be the only one left, and I have played with fire enough already.

And then I will finally be able to see how hot this MacBook runs with its dedicated graphics card, and how its battery copes with being plugged in all the time.
