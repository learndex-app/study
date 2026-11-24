---
key: "offline-first"
lang: "fr"
title: "Étudier sans connexion"
description: "Vos decks, progrès et critiques en direct sur l'appareil. Le mode avion est très bien."
date: "2026-12-06"
slug: "étudier-sans-connexion"
categories: [learning]
tags: [pwa, offline]
---
LearnDex conserve vos decks, vos paramètres et votre historique de révision dans IndexedDB sur votre appareil. Une fois l'application chargée, le mode avion n'arrêtera pas une session d'étude.

## Ce qui fonctionne sans signal

Les cartes, les détails des jetons, les notes de grammaire, les diagrammes de phrases et le planificateur de révision s'exécutent tous localement. Les packs vocaux Piper sont téléchargés une fois, puis restent dans le stockage local. Vous n'avez pas besoin d'un compte ou d'un serveur pour évaluer une carte.

## La seule exception

Les packs vocaux Piper en option proviennent de Hugging Face lors du premier téléchargement. Après cela, ils sont mis en cache. Si vous n'avez pas encore téléchargé de voix, le bouton Parler vous demandera de le faire dans Paramètres.

La suppression des données du site supprime votre progression et vos voix mises en cache. Exportez d’abord une sauvegarde depuis les paramètres si vous souhaitez les conserver.
