---
key: "fsrs-explained"
lang: "en"
title: "How FSRS schedules your reviews"
description: "LearnDex calculates the next review date after every rating. No calendar math for you."
date: "2026-12-03"
slug: "how-fsrs-schedules-your-reviews"
categories: [learning]
tags: [sentences, study]
---
After you rate a card, LearnDex does not add a fixed number of days. It uses FSRS to work out when you are likely to forget that sentence and schedules the next review around that point.

## What the rating does

Again means the sentence needs to come back soon. Hard pushes it a little further. Good places it at a comfortable interval. Easy gives it a longer gap. The scheduler stores the result locally and updates the due count on your dashboard.

## You can ignore the math

Nothing in the study flow asks you to pick an interval. You rate the card and move on. If you miss a day, the queue catches up in order, with older reviews first.

Progress lives in IndexedDB on your device. You can export a backup from Settings if you want to move it to another browser.
