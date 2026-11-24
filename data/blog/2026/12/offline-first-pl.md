---
key: "offline-first"
lang: "pl"
title: "Studia bez połączenia"
description: "Twoje talie, postępy i recenzje są dostępne na urządzeniu. Tryb samolotowy jest w porządku."
date: "2026-12-06"
slug: "studia-bez-połączenia"
categories: [learning]
tags: [pwa, offline]
---
LearnDex przechowuje Twoje talie, ustawienia i historię recenzji w IndexedDB na Twoim urządzeniu. Po załadowaniu aplikacji tryb samolotowy nie zatrzyma sesji nauki.

## Co działa bez sygnału

Karty, szczegóły tokenów, notatki gramatyczne, diagramy zdań i harmonogram recenzji działają lokalnie. Pakiety głosowe Piper są pobierane raz i pozostają w pamięci lokalnej. Nie potrzebujesz konta ani serwera, aby ocenić kartę.

## Jedyny wyjątek

Opcjonalne pakiety głosowe Piper pochodzą z Hugging Face przy pierwszym pobraniu. Następnie są buforowane. Jeśli nie pobrałeś jeszcze głosu, przycisk Mów poinformuje Cię, aby to zrobić w Ustawieniach.

Wyczyszczenie danych witryny powoduje usunięcie postępów i głosów zapisanych w pamięci podręcznej. Jeśli chcesz je zachować, najpierw wyeksportuj kopię zapasową z Ustawień.
