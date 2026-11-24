---
key: "offline-first"
lang: "es"
title: "Estudiar sin conexión"
description: "Tus mazos, progreso y reseñas se encuentran en el dispositivo. El modo avión está bien."
date: "2026-12-06"
slug: "estudiar-sin-conexión"
categories: [learning]
tags: [pwa, offline]
---
LearnDex mantiene sus mazos, configuraciones e historial de revisiones en IndexedDB en su dispositivo. Una vez que la aplicación se haya cargado, el modo avión no detendrá una sesión de estudio.

## Lo que funciona sin señal

Las tarjetas, los detalles de las fichas, las notas gramaticales, los diagramas de oraciones y el programador de revisión se ejecutan localmente. Los paquetes de voz de Piper se descargan una vez y luego permanecen en el almacenamiento local. No necesitas una cuenta ni un servidor para calificar una tarjeta.

## La única excepción

Los paquetes de voz opcionales de Piper provienen de Hugging Face en la primera descarga. Después de eso, se almacenan en caché. Si aún no has descargado una voz, el botón Hablar te indicará que lo hagas en Configuración.

Al borrar los datos del sitio, se elimina el progreso y las voces almacenadas en caché. Primero exporte una copia de seguridad desde Configuración si desea conservarla.
