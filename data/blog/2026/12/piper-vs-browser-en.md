---
key: "piper-vs-browser"
lang: "en"
title: "Why LearnDex uses Piper voices"
description: "Local neural voices sound consistent across devices; browser voices often do not."
date: "2026-12-07"
slug: "why-learndex-uses-piper-voices"
categories: [pronunciation]
tags: [tts, offline]
---
LearnDex uses local Piper voices for pronunciation. Browser speech synthesis used to be an option, but it produced different results across devices and sometimes stayed silent in installed apps.

## Why local voices

A Piper model runs on your device after a one time download. The same voice sounds the same on every phone, and it works offline. Browser voices depend on what the operating system happens to provide, and several languages have no usable voice at all.

## Download once

Open Settings, choose the target language and download a voice pack. It takes roughly 60 MB and goes into local storage. The Speak button on a card uses that voice from then on.

If no pack is installed, the app shows a message pointing you to Settings instead of staying quiet.
