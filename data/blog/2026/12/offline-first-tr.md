---
key: "offline-first"
lang: "tr"
title: "Bağlantısız çalışmak"
description: "Desteler, ilerleme ve tekrarlar cihazında duruyor. Uçak modu sorun değil."
date: "2026-12-06"
slug: "bağlantısız-çalışmak"
categories: [learning]
tags: [pwa, offline]
---
LearnDex, destelerinizi, ayarlarınızı ve inceleme geçmişinizi cihazınızdaki IndexedDB'de tutar. Uygulama yüklendikten sonra uçak modu çalışma oturumunu durdurmaz.

## Sinyal olmadan ne çalışır?

Kartlar, belirteç ayrıntıları, dilbilgisi notları, cümle şemaları ve inceleme zamanlayıcının tümü yerel olarak çalışır. Piper ses paketleri bir kez indirilir ve ardından yerel depolamada kalır. Bir kartı derecelendirmek için bir hesaba veya sunucuya ihtiyacınız yoktur.

## Tek istisna

İsteğe bağlı Piper ses paketleri ilk indirmede Hugging Face'ten gelir. Bundan sonra önbelleğe alınırlar. Henüz bir ses indirmediyseniz, Konuş düğmesi bunu Ayarlar'da yapmanızı söyleyecektir.

Site verilerinin temizlenmesi, ilerleme durumunuzu ve önbelleğe alınmış seslerinizi kaldırır. Bir yedeği saklamak istiyorsanız önce Ayarlar'dan dışa aktarın.
