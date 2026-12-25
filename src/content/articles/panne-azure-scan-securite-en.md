---
title: "A security scan took down part of Azure"
locale: "en"
articleSlug: "panne-azure-scan-securite-en"
translationKey: "panne-azure-scan-securite"
publishedAt: "2027-01-21"
label: "Incidents / Cloud"
readTime: "5 min"
excerpt: "On 13 December 2026, an authorised internal scan woke up an old bug in the agent that runs on Azure’s storage servers. What interests me is why nobody rolled it out gently."
seoTitle: "Azure outage, December 2026: the security scan behind it"
seoDescription: "An internal security scan, a dormant defect in the Host Agent and a protection that made the outage bigger: what I take from the Azure post-mortem."
heroImage: "/blog/panne-azure-scan-securite/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt looks at his pager, beside a beam sweeping servers marked with red crosses, a clock at 17:20 and a green shield turning into a cross"
---

On 13 December 2026, an internal security scan took down part of Azure’s storage. It was authorised, it was run by Microsoft’s own teams, and it changed nothing on the machines. It is a bit as if the company doctor had put part of the staff on sick leave just by taking their blood pressure.

[Microsoft’s post-mortem](https://azure.status.microsoft/en-us/status/history/) (incident YG6T-SK8) is public, it is well written, and I have a personal reason to read it closely: I work on managing agents deployed across fleets of machines, and that is exactly where this outage happened. So we are going to see how a simple scan could do so much damage, what the evening looked like for the people on call, and what I take from it for all our tools that talk to a whole fleet in one go.

## A bug asleep since day one

On every storage server runs a small management service, the Host Agent. It had carried a defect since its very first version, and nobody had seen it because nothing ever triggered it. Then the scan came by, woke the beast, and on some of the servers the agent stopped.

At that point, the platform did exactly what it had been taught. When this agent stops without warning, the platform treats the server as suspect and takes it out of service, long enough to check that it is fine. For a single machine in its corner, that is a very good rule, and we would all be glad to have it. But that evening it applied to a lot of machines within a few hours, all taken out as a precaution, a bit like a school nurse sending every feverish pupil home, without noticing that the queue goes all the way round the building. The scan itself stopped at around 18:25 UTC, leaving unstable agents behind it.

<figure class="explanatory-diagram">
  <img src="/blog/panne-azure-scan-securite/scene.webp" alt="Servers with thermometers in their mouths queue around a school. Beneath a green cross, a robotic arm points the first server toward the exit." width="720" height="405" loading="lazy" decoding="async" />
  <figcaption>At this rate, even the school bell is going home.</figcaption>
</figure>

<figure class="explanatory-diagram">
  <a href="/blog/panne-azure-scan-securite/outage-chain-en.svg" aria-label="Open the diagram full size"><img src="/blog/panne-azure-scan-securite/outage-chain-en.svg" alt="Diagram of the chain: an authorised security scan triggers an old defect, the management agent stops, the platform takes the servers out as a precaution, storage stops responding" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Four links, and each one is defensible when you look at it alone.</figcaption>
</figure>

## The on-call evening

The impact starts at 17:20 UTC. The first alert comes in five minutes later, and at 17:31 the on-call phone rings. By 19:15 the team has the probable mechanism, and at 20:11 it has validated the recovery procedure on a few servers. You tell yourself that the worst is over and that dinner is within reach.

Well, no, because now that procedure has to be applied everywhere. At 23:46, a third of the affected machines are back. It takes until 4:30 in the morning to recover around 99% of them, and only at 11:55 does Microsoft declare all storage available. In the end, understanding the problem took about two hours, and repairing the fleet ate the rest of the night. I spare a thought for those who spent it watching a percentage climb.

Meanwhile, about twenty services listed in the report are taking the hit, including virtual machines, SQL Database, Cosmos DB and Key Vault. Microsoft counts 57 regions with an impact, and never more than 10% of the storage nodes in any one region. Put that way, ten percent sounds like a mild cold. Then again, if your application needed one of the disks concerned, for you it was 100%.

## "Don’t worry, it’s only a read"

Microsoft does have progressive rollout rules: start small, watch, and widen if all goes well. The scan slipped past them because it was filed under security assessment and did not modify the infrastructure. And frankly, I understand the reasoning, we all tell ourselves the same thing about an inventory tool or a probe. It is only reading, what could possibly happen?

But when you send the same read to a whole fleet at the same time, you change the load and the behaviour of everything listening on the other side. An agent that receives a request it does not expect can crash just as well as with a new binary, and it can do so everywhere at once, in chorus. So Microsoft changed its rule: new security scans, including future runs of this one, will go out progressively.

## When the cure is worse

The other thing I take away is the protection itself. Setting a suspicious server aside is healthy. But if you set them all aside without wondering why there are so many, the protection ends up causing the outage.

We have the same thing at our scale. Typically, a slightly too strict health check that takes every instance out from behind the load balancer, or an automatic restart looping across all the pods. In my opinion, past a certain number, the automation should ease off and call someone, because a human will find it odd that the whole fleet falls ill on the same evening. For its part, Microsoft has announced configuration changes for resilience, estimated for January 2027, and the definitive fix for the agent for April 2027.

## The list I would make tonight

After reading this, I would start by looking for the tools that touch all my machines at the same time, without going through my deployment process. The vulnerability scanner and the inventory agent come to mind quickly. Certificate rotation a little less, and even less the small Friday clean-up script, the one nobody dares open any more and that still holds the keys to the whole house.

For each of them, I would ask whether it can first run on 1% of the fleet, so that any nasty surprise stays a small one. And I would check that the people on call know when it runs, which barely costs a message. At 17:31, when the phone rings, knowing that a scan is running saves you precious time.
