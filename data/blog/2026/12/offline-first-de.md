---
key: "offline-first"
lang: "de"
title: "Studieren ohne Verbindung"
description: "Deine Decks, Fortschritte und Rezensionen live auf dem Gerät. Der Flugmodus ist in Ordnung."
date: "2026-12-06"
slug: "studieren-ohne-verbindung"
categories: [learning]
tags: [pwa, offline]
---
LearnDex speichert Ihre Decks, Einstellungen und Überprüfungshistorie in IndexedDB auf Ihrem Gerät. Sobald die App geladen ist, stoppt der Flugmodus eine Lernsitzung nicht mehr.

## Was ohne Signal funktioniert

Karten, Token-Details, Grammatiknotizen, Satzdiagramme und der Überprüfungsplaner werden alle lokal ausgeführt. Piper-Sprachpakete werden einmal heruntergeladen und bleiben dann im lokalen Speicher. Um eine Karte zu bewerten, benötigen Sie weder ein Konto noch einen Server.

## Die einzige Ausnahme

Optionale Piper-Sprachpakete werden beim ersten Download von Hugging Face bereitgestellt. Danach werden sie zwischengespeichert. Wenn Sie noch keine Stimme heruntergeladen haben, werden Sie in den Einstellungen über die Schaltfläche „Sprechen“ dazu aufgefordert, dies zu tun.

Durch das Löschen der Site-Daten werden Ihr Fortschritt und die zwischengespeicherten Stimmen gelöscht. Exportieren Sie zunächst ein Backup aus den Einstellungen, wenn Sie diese behalten möchten.
