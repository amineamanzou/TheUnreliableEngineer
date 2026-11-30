---
title: "How I got interested in the audio models behind our meeting tools"
locale: "en"
articleSlug: "suivi-reunion-modeles-audio-en"
translationKey: "suivi-reunion-modeles-audio"
publishedAt: "2026-12-03"
label: "Experiments / SRE"
readTime: "6 min"
excerpt: "The automatic notes in Meet and Teams have always intrigued me. Why I built my own local meeting follow-up, what broke along the way, and what I am aiming for."
seoTitle: "Local meeting follow-up: what I learned from the audio models"
seoDescription: "Transcription, speaker separation, memory from one call to the next: why I built my own local meeting follow-up tool, what broke along the way and what is still missing."
heroImage: "/blog/suivi-reunion-modeles-audio/cover.webp"
heroImageAlt: "The engineer in a red plaid shirt cups his ear in front of a waveform marked 38/38, two speech bubbles numbered 1 and 2, and a row of silhouettes with only one lit"
---

Automatic meeting notes have always intrigued me: [Gemini transcribing and summarising a Google Meet](https://support.google.com/meet/answer/14754931), [Copilot doing the same in Teams](https://support.microsoft.com/en-us/teams/copilot/catch-up-on-meetings-with-microsoft-365-copilot-in-teams). I use Gemini’s, because they come out of the box. In my acquisition pipelines, people book a slot, it lands in my Google Calendar on its own, and the transcript follows.

The trap is that each transcript lives alone. There is no shared memory from one call to the next, and when I see someone again, it is on me to find out in what context we last spoke. To me, these solutions do not make use of the data they capture, and they have no agentic workflow anywhere in their process. In May, I started building my own meeting follow-up.

## Simple calls, and still

The calls I get are sales outreach, needs assessment, and profile recommendations when I do business referrals. It is a long way from six people in a room on a complex topic. Even there, I was losing the thread from one call to the next.

There was curiosity too. I wanted to know how these models work, where they stand, what came out recently, and see what I could bring to this niche. Around me, quite a few friends were disappointed by what they had tried on the market, hardware devices and software alike.

## From a voice recorder to three apps

At first, it was a pipeline. I recorded with the Voice Memos app, sent the file to my Mac over AirDrop, and the Mac did the audio processing: transcription with [Whisper](https://github.com/ml-explore/mlx-examples/tree/main/whisper), then speaker separation with [pyannote](https://github.com/pyannote/pyannote-audio) to know who speaks when. In June, I added an iCloud folder that the Mac checks every five minutes. In August came the native apps, on Mac, iPhone and Apple Watch.

Almost all the code was written by coding agents. The repository has more than 1,700 commits, 664 of them in September alone.

<figure class="explanatory-diagram">
  <a href="/blog/suivi-reunion-modeles-audio/where-it-runs-en.svg" aria-label="Open the diagram at full size"><img src="/blog/suivi-reunion-modeles-audio/where-it-runs-en.svg" alt="Diagram: the iPhone and the watch capture the microphone, the Mac runs transcription, speaker separation and analysis locally, and the cloud remains an invitation-only option using the user’s own key" width="720" height="405" loading="lazy" decoding="async" /></a>
  <figcaption>What runs where in my tool today.</figcaption>
</figure>

## Transcribing is not conversing

Getting my hands into it, I understood that these are two models doing two jobs. Speech-to-text, Whisper in my case, cuts the audio into thirty-second windows, turns them into a spectrogram, then writes the text token after token, like an LLM reading sound instead of a prompt. It does not know who is speaking.

That is the job of speaker separation, known as diarization. Another model spots the moments when someone speaks, computes a voice print for each passage, then groups the passages that sound alike. It does not understand a word of what is said, and it knows no names.

The AIs you talk to directly do not work like that. For a long time they chained three steps: STT, an LLM, then TTS to say the answer out loud. Each step waits for the previous one, and that is too slow for a conversation. Today, we have models that speak while they listen. [Haru-4B](https://blog.higurashi.ai/melte/haru4b/), released in mid-November by higurashi, a Japanese lab, processes the incoming voice and the one it produces at the same time, in 133-millisecond slices.

My tool does not speak: it transcribes, it separates the voices, and the analysis comes afterwards.

## No bot in the meeting

Seeing a bot, or three, join a call has become frowned upon. A lot of software now offers a discreet agent that runs locally and does not need to connect to the meeting to do the work. I made the same choice: the tool only listens to the microphone.

All the processing stays on my devices, with a Qwen model for the analysis. I have the same rule for my email: I refuse to send it to an LLM in the cloud.

The other choice is that the tool does not guess names. Until I have confirmed myself who is who, a speaker stays “Voice 1” or “Voice 2”. In October, I measured voice recognition on my confirmed samples: the right person came first in 38 trials out of 38. With the threshold I set, the tool still abstained every time. I prefer that to an “I’ll take care of it” attributed to the wrong person.

## What broke along the way

The trap is that I first built an engineer’s tool. At the end of June, the interface still looked like a monitoring cockpit. It showed me where the pipeline was, when what I wanted to know was what had been said and what I had to do about it.

Around the same time, I took stock of the first 65 meetings processed. Only 4 had decisions tied to the passage that justifies them. Transcription worked, but what I look for when I reopen a meeting, who decided what and what I promised, was not there.

And on September 13, after an update, I opened the app and the library was empty. The automated checks had passed, on synthetic data. The app was looking for its data in a new folder. Nothing was lost, but 15 GB had to be copied back.

## Where it helped me

The tool really helped me at a time when I was questioning how I do acquisition: how I introduce myself, how my seniority comes across, whether what I say is concise and effective.

Several times, I went back to it by plugging my agent into it through an [MCP](https://modelcontextprotocol.io/) server, always my local agent. I ask it which salesperson I promised to put a given candidate in front of, which profile I need to follow up with for a given company’s need, or what percentage of the referral contract the freelancer I am placing chose to pay back to me.

It also helps to go back over an exchange to understand how it unfolded and spot patterns. The same sentence coming back, word for word, from one conversation to the next, for example. When you can check it, you stay solid instead of doubting your memory.

## The potential is in the data

Once my own solution was built, I generalised it, then I put it up against what exists. At the end of November, I ran the market through a bench: 47 offerings and projects in the inventory, open source, paid, freemium. I wanted to describe the user experience, and spot the valuable things missing from these solutions.

If an organisation adopts a meeting follow-up solution, what it can get out of its data is huge. On a political debate, we can now measure who interrupted whom, each person’s speaking time, the rate in words per second, and draw the graph of who talks to whom. From there, you can guess the power dynamics.

Someone walking into a meeting mostly wants not to waste time: get their message across, get organised, leave with a list of decisions, know who promised what, and move on to the real work. Not put another hour into agile rituals.

## What I am aiming for

There is that meme of the candidate in an interview, with an AI whispering notes and tips during the call. To me, it is a kind of fantasy: a tool on screen that assists you without you talking to it. You stay focused on your meeting, and it brings up the note or the quote you need at that moment.

Today, I am still the one who goes and asks. I think we will want it to be automatic: a permanent agent that comes and tells you “you have a meeting in ten minutes, it comes back every week or every two weeks, here are the minutes of the last one so you can prepare”.

You have to start with something. For now, I am the only one using it, and I have not sold anything. In November, I opened a production environment, with an invitation-only cloud import, for those who agree to bring their own model key.

The assistant that whispers the right note during the call does not exist yet.
