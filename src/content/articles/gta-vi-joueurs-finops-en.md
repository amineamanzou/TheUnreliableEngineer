---
title: "GTA VI: I look at the launch from the on-call side, and from the bill"
locale: "en"
articleSlug: "gta-vi-joueurs-finops-en"
translationKey: "gta-vi-joueurs-finops"
publishedAt: "2026-12-10"
label: "Experiments / SRE"
readTime: "6 min"
excerpt: "GTA VI came out on November 19, and the outage everyone talked about was at Sony. What I take from it on dependencies, traffic peaks and cost per player."
seoTitle: "GTA VI launch: the PSN outage, the peak and the bill, seen by an SRE"
seoDescription: "The GTA VI launch from the operations side: the PlayStation Network outage the day before, the retries at the peak, and why cost per player is decided before launch day."
heroImage: "/blog/gta-vi-joueurs-finops/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt holds out a wad of cash in front of a curve of outage reports climbing to 8,900, the GTA VI logo above a download arrow marked 212 and a timeline from November 18 to 19"
---

GTA VI came out on November 19. The next day, Take-Two announced [3.79 billion dollars in first-day sales](https://www.take2games.com/ir/news/grand-theft-auto-vi-shatters-entertainment-box-office-records), according to its own estimates, and 32.5 million units sold before release. On the operations side, the outage everyone talked about was not at Rockstar. It was at Sony, on the PlayStation Network, a few hours before the game opened.

I have never worked in the video game industry. I did back-end work on serious games at a small agency, for large accounts, and between that and working at Rockstar or Ubisoft, there is a gap. I have never written a game loop. The last time I wrote about games here, it was to [compare observability to a Hearthstone deck tracker](/en/blog/observability-deck-tracker-developer/). What I know are critical migrations, on-call shifts and multi-region: I have worked on Kafka clusters distributed across EMEA, the Americas and APAC, in contexts where you do scaling, load balancing and deployment strategy. My opinion, seen from there: a launch of this size is decided at the providers you depend on, and the bill is decided before launch day.

## Like everyone else, I had taken the day off

Like everyone else, I took the day off for the release. And like everyone else, I started the download as soon as it opened: [pre-loading began on November 10](https://support.rockstargames.com/articles/7nPqOA2uCbpEQHXx7KVrYd/grand-theft-auto-vi-pre-load-faq), nine days before.

To me, that is the most important detail of this launch. The game weighs up to 212 GB. If each of the 32.5 million units sold before release is downloaded once, that makes nearly 7 exabytes to serve. If you open the download at midnight on launch day, your servers do not hold the load. And you create a feeling of unfairness, because the time at which each person can play depends on their connection.

The smart move is to spread the download over time, even if it means giving each person a different opening time, like a canary deployment. On PS5, pre-loading opened at midnight local time, time zone by time zone. On Xbox, it opened everywhere at once, at midnight GMT.

The release also went time zone by time zone, at midnight local time. That spreads out the arrival of players, and there are always people who jump the queue. We saw streamers [set their console to New Zealand](https://www.vice.com/en/article/gta-6-new-zealand-trick-xbox-ps5/), the first country to reach midnight, to stream the game exclusively without waiting for it to arrive in their region. I tie all of that back to what I know: load balancing, and prevention.

## What happened at Sony

On November 18, around 6 p.m. GMT, [reports were climbing on Downdetector](https://www.ibtimes.co.uk/psn-sign-problems-before-gta-6-release-1833247) while the PlayStation status page, according to IBTimes, still showed every service as green. Sony acknowledged the outage afterwards, without giving its cause.

On the 19th, it starts again. The game opens in the United States and, ten minutes later, [reports pass 8,900](https://www.digit.in/news/gaming/playstation-down-again-thousands-of-users-report-server-connection-and-login-issues.html). Sony warns that players may have difficulty launching games, apps or network features, then announces that it is fixed.

<figure class="explanatory-diagram">
  <a href="/blog/gta-vi-joueurs-finops/launch-timeline-en.svg" aria-label="Open the diagram at full size"><img src="/blog/gta-vi-joueurs-finops/launch-timeline-en.svg" alt="Timeline of the GTA VI launch: 876 reports on the PlayStation Network on November 18 around 6 p.m. GMT, the game opening in the United States on the 19th at 5 a.m. GMT, a peak above 8,900 reports ten minutes later, then Sony’s message, with no cause announced" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Reports on the PlayStation Network side, according to IBTimes and Digit. Times in GMT.</figcaption>
</figure>

The detail that speaks to me is the status page lagging behind the users. One year earlier, to the day, it was Cloudflare: on November 18, 2025, [their status page went down](https://blog.cloudflare.com/18-november-2025-outage/) at the same time as their network. I check a status page, but I do not rely on it.

## What Rockstar does not control

On consoles, Rockstar does not distribute its game on its own. It [launched on PS5 and Xbox Series X|S](https://www.take2games.com/ir/news/rockstar-games-announces-grand-theft-auto-vi-now-available), and the Sony and Microsoft stores are the ones that serve the files, check the licenses and sign the accounts in.

The trap is to rehearse only what you control. You test your own services, and on launch night you discover the rest of the chain. This time, players also needed [a PS5 system update](https://www.dlcompare.com/gaming-news/gta-6-day-one-patch-two-silent-updates-and-a-psn-outage), released the day before, before the game would agree to start.

When you depend on a platform like that, you have to be able to answer one question fast: is it coming from us? If the player cannot sign in to PSN, our logs are clean. Their request never reached us.

## The peak, then the retries

The crowd had been announced. A month earlier, [BambooHR measured nearly 13% more time-off requests](https://www.bamboohr.com/resources/data-at-work/data-stories/gta-pto) for that Thursday in the United States, compared with the equivalent Thursdays of previous years. People who, like me, take the day off to press the same button at the same hour.

In those moments, the peak hurts, and the retries hurt even more. A player who cannot sign in retries right away, millions of consoles do the same, and a service that restarts takes back all the accumulated traffic at once. The curves go wild while the service may actually be recovering.

In my labs, I ramp up the load in steps. For [my fleet management benchmark](/en/blog/opamp-fleet-management-benchmark/), that meant: 100 simulated agents, then 250, 500, 1,000, 2,000 and 5,000. It is another scale, I am not comparing. But each step is where you see what breaks first.

## The bill

The 7 exabytes of the download go through the platforms. I do not have the details of their contracts, so I stop at the calculation.

What I have seen elsewhere is what happens when nobody looks at that number. During an audit at a client, [there was no model for charging telemetry back internally](/en/blog/opamp-fleet-management-governance/), and the teams did not really see the cost of what they produced. In that case, when the bill explodes, the answer comes fast: it is not our problem, it is the observability team’s.

Even in my labs, I stay frugal. The cloud is expensive, and FinOps always ends up reminding you who pays the bill.

That is what I recommend for a launch: a cost per unit served, decided beforehand. The cost per download, the cost per hour of play, and what the reserve you keep for the peak costs. The FinOps Foundation calls this [unit economics](https://www.finops.org/framework/capabilities/unit-economics/). A reserve costs money, but it compares with what a failed launch night costs.

At Orange, during the migration of 30 million mailboxes, I knew that number: one month of delay in the contract meant one million euros billed.
