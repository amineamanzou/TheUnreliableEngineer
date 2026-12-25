---
title: "A security scan took down part of Azure"
locale: "en"
articleSlug: "panne-azure-scan-securite-en"
translationKey: "panne-azure-scan-securite"
publishedAt: "2027-01-21"
label: "Incidents / Cloud"
readTime: "4 min"
excerpt: "On 13 December 2026, an authorised internal scan woke up an old bug in the agent that runs on Azure’s storage servers. What interests me is why nobody rolled it out gently."
seoTitle: "Azure outage, December 2026: the security scan behind it"
seoDescription: "An internal security scan, a dormant defect in the Host Agent and a protection that made the outage bigger: what I take from the Azure post-mortem."
heroImage: "/blog/panne-azure-scan-securite/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt looks at his pager, beside a beam sweeping servers marked with red crosses, a clock at 17:20 and a green shield turning into a cross"
---

An internal security scan, authorised, launched by Microsoft’s own teams. It changes nothing on the machines. And on 13 December 2026, it took down part of Azure Storage.

[Microsoft’s post-mortem](https://azure.status.microsoft/en-us/status/history/) (incident YG6T-SK8) is public, and it is well written. I have a personal reason to read it closely: I work on managing agents deployed across fleets of machines, and this outage goes right through there.

## What happened

Every storage server runs a small management service, the Host Agent. It had contained a defect since its very first version. Nobody had seen it, because nothing triggered it.

The scan triggered it. On a subset of servers, the agent stopped.

The platform then did what it was designed to do. When that agent stops without warning, it treats the server as suspect and takes it out of service until it can verify that it is healthy. For a single machine, that is a very good rule. Here, it applied to a lot of machines within hours. The scan ended at around 18:25 UTC, but it had left unstable agents behind it.

The servers were taken out as a precaution, until they could be verified.

<figure class="explanatory-diagram">
  <a href="/blog/panne-azure-scan-securite/outage-chain-en.svg" aria-label="Open the diagram full size"><img src="/blog/panne-azure-scan-securite/outage-chain-en.svg" alt="Diagram of the chain: an authorised security scan triggers an old defect, the management agent stops, the platform takes the servers out as a precaution, storage stops responding" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Four links, and none of them is absurd on its own.</figcaption>
</figure>

## The evening, as seen by the person on call

Times are in UTC. The impact starts at 17:20. The first alert arrives five minutes later, and the on-call engineer is engaged at 17:31.

At 19:15, the likely mechanism is identified. At 20:11, the recovery procedure is validated on a few servers. Then it has to go everywhere. At 23:46, a third of the affected machines are back. It takes until 04:30 to get about 99% of them back, and until 11:55 for Microsoft to declare all storage available.

Look at how the time is split. Understanding took about two hours. Repairing the fleet took the rest of the night.

Meanwhile, some twenty services listed in the report were affected, including virtual machines, SQL Database, Cosmos DB and Key Vault. Microsoft counts 57 regions with some impact, and never more than 10% of the storage nodes in any one region. Ten percent sounds small, until your application needs one of the disks involved.

## "This is not a deployment"

Microsoft has rules for progressive rollout. You start small, you watch, you widen. The scan was not subject to them. It was classified as a security assessment, and since it does not modify the infrastructure, it went out without that progression.

I understand the reasoning. You could say the same of a read, an inventory tool or a probe.

The catch is that a read sent to a whole fleet at the same moment changes the load and the behaviour of everything listening to it. An agent that receives an unexpected request can crash just as well as with a new binary.

Microsoft has changed its rule. New security scans, including future runs of this one, will roll out progressively.

## A protection that hits everyone

The other lesson is in the safety mechanism. Taking out one suspect server is healthy. Taking out every suspect server, without asking why there are so many of them, becomes the outage.

You find the same thing in humbler places. A health check that is too strict and removes every instance behind a load balancer. An automatic restart looping across all the pods. Past a certain number, the automation should stop and call someone.

That is my opinion; the report does not put it that way. Microsoft announces configuration changes for resilience, estimated for January 2027, and the permanent fix to the agent for April 2027.

## What I look at on my side

After reading this, I would write a short list. Which tools touch all my machines at the same time, without going through my deployment process? The vulnerability scanner, the inventory agent, the certificate rotation, the Friday clean-up script.

Then, for each one, two questions. Can we run it on 1% of the fleet first? And does the person on call know it is running?

The second is the cheaper one. At 17:31, when the phone rings, knowing that a scan has just gone through saves time.
