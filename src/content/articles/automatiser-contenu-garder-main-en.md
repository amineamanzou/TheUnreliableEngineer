---
title: "I automated my content creation: here is where I keep control"
locale: "en"
articleSlug: "automatiser-contenu-garder-main-en"
translationKey: "automatiser-contenu-garder-main"
publishedAt: "2026-12-17"
label: "Experiments / SRE"
readTime: "5 min"
excerpt: "From editing on a phone to a chain of agents: what I automated in my content creation, what I did not keep, and why I stay in front of the camera."
seoTitle: "Automating content creation with agents: what I keep for myself"
seoDescription: "Ten months of automating my content creation: one project per task, the Content Lab, reviewing by voice, and the rule I keep, a human in front of the camera."
heroImage: "/blog/automatiser-contenu-garder-main/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt raises his hand to say stop in front of a chain of three automated steps, a subtitled video marked 20 € and two edit durations, 1 h 30 and 20 minutes"
---

I have been writing on LinkedIn for at least two and a half years. Little by little, I started using AI, then generating images with Gemini, and that is where I found my character.

Then a friend convinced me to move to video. He knew I had a skill I was not using. I did video production for other people for a long time, rarely for myself: in 2008, I was already following Andrew Kramer’s tutorials on Video Copilot, and I started video production in 2017. I kept tech and video creation apart. I started thinking about it in November 2025, and I launched in February.

My opinion, ten months later: automate everything that brings you no value, and keep control of your creative process, the thing that sets you apart from other creators.

## It all starts with a 20-euro subscription

I launched during a month packed with conferences. I had a conference review format, shot on site, and I was travelling all the time. I edited my videos on my phone, in CapCut.

A month later, the app was charging for automatic subtitles. As an engineer, when I am told “you are going to pay 20 euros to get subtitles at the bottom of your video”, I tell myself that editing on a phone is not practical, and that it is time to step up. I got to work on it in March.

## One project per task

At first, they were separate projects. One project for the cuts, one for transcription and subtitling, one for illustration, and a last one for assembly and publishing through [Postiz](https://postiz.com/).

I even had my own Postiz instance, on-prem, hosted on my server. I ended up taking their cloud subscription: getting API access from Meta or TikTok is hell.

Along the way, my vision changed. I was looking for tooling to automate my edits, and I found myself building an infrastructure for the whole creation cycle. The concept: remove the toil, keep the decisions. Stop racking your brain over a scene you forgot to cut, and focus on what you really bring: your personality, your creativity, your choices. Then the corrections and the art direction, the things you adjust over the long term.

<figure class="explanatory-diagram">
  <a href="/blog/automatiser-contenu-garder-main/who-does-what-en.svg" aria-label="Open the diagram at full size"><img src="/blog/automatiser-contenu-garder-main/who-does-what-en.svg" alt="Diagram of the content chain: thinking, shooting and review stay with me; cuts, subtitles, illustration, assembly and publishing are done by agents" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>Who does what in my content chain.</figcaption>
</figure>

## The Content Lab, overtaken by the models

My first attempt at bringing all these tools together was a Content Lab. People would come to this lab and ask an agent to create their visual identity, then their content.

That idea lost its appeal right after the summer, when the models stepped up a level. Creators started saying that doing motion design or editing with Claude and the new models had become simple. I agree. But from scratch, a model you hand a video to edit takes between 45 minutes and 1 h 30. With the tooling and the projects I put in place, the edit comes out in 20 minutes.

## What I did not keep

Video generation did not win me over, and it did not stay in my workflow. The tool I tried has marketing that is too aggressive for me, and I am not a fan of a subscription whose terms change after you sign.

There is one principle I will not bend on: the creator has to bring their personality. Content that is 100% generated, edited and published by AI, I rule out. You need a human in the loop. Someone who sits down in front of their camera, who expresses something, who shoots several scenes, who takes the ideas that are trending and makes them their own. The audience gets attached to a human and to an emotion.

## What it costs me

My production chain does not have to reinvent or recode its graphic components for every video. By nature, it uses few tokens: a video costs me a few percent of the weekly quota of a 100-euro subscription.

A 20-euro subscription, I think, is only just enough, especially on heavy weeks, with content variants, trial reels and format tests.

In time, three things are left for me: thinking, shooting and review.

## Review, by voice

This is where my review system comes in, and I made a video about it. In front of an agent, in a chat, reviewing a video is very hard. You have to write to it that at such a second, when you say such a sentence, it forgot such a thing.

So I built an app, Media Review. I watch, I comment by voice, and my comment is attached automatically to the timestamp. The agent reaches it through an MCP server. It is not public yet. It will be part of the ecosystem, and you will be able to plug it into your Claude, your ChatGPT or my future Content Factory.

## Next: a Content Factory

In late October and early November, I got interested in Software Factories and permanent agents. I told myself there was something to do: take the workflows of a Software Factory and reproduce them in a Content Factory. On top, a permanent agent acts as an overlay that makes the service accessible. It is proactive: it comes back to the creator so they do not forget to post and to give their media some attention.

If a freelancer asks me tomorrow whether they should automate their content, my answer is yes, 100%.

The Content Factory itself is still to be built.
