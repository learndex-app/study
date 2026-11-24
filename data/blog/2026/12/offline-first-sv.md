---
key: "offline-first"
lang: "sv"
title: "Studerar utan anknytning"
description: "Dina kortlekar, framsteg och recensioner live på enheten. Flygplansläget är bra."
date: "2026-12-06"
slug: "studerar-utan-anknytning"
categories: [learning]
tags: [pwa, offline]
---
LearnDex sparar dina kortlekar, inställningar och granskningshistorik i IndexedDB på din enhet. När appen väl har laddats kommer flygplansläget inte att stoppa en studiesession.

## Det som fungerar utan en signal

Kort, tokendetaljer, grammatikanteckningar, meningsdiagram och granskningsschemaläggaren körs alla lokalt. Piper röstpaket laddas ner en gång och stannar sedan i lokal lagring. Du behöver inte ett konto eller en server för att betygsätta ett kort.

## Det enda undantaget

Valfria Piper-röstpaket kommer från Hugging Face vid första nedladdningen. Efter det cachas de. Om du inte har laddat ner en röst än, talar knappen Tala om att du ska göra det i Inställningar.

Rensa webbplatsdata tar bort dina framsteg och cachade röster. Exportera en säkerhetskopia från Inställningar först om du vill behålla dem.
