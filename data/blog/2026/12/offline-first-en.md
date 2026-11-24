---
key: "offline-first"
lang: "en"
title: "Studying with no connection"
description: "Your decks, progress and reviews live on the device. Airplane mode is fine."
date: "2026-12-06"
slug: "studying-with-no-connection"
categories: [learning]
tags: [pwa, offline]
---
LearnDex keeps your decks, settings and review history in IndexedDB on your device. Once the app has loaded, airplane mode will not stop a study session.

## What works without a signal

Cards, token details, grammar notes, sentence diagrams and the review scheduler all run locally. Piper voice packs download once and then stay in local storage. You do not need an account or a server to rate a card.

## The one exception

Optional Piper voice packs come from Hugging Face on first download. After that they are cached. If you have not downloaded a voice yet, the Speak button will tell you to do that in Settings.

Clearing site data removes your progress and cached voices. Export a backup from Settings first if you want to keep them.
