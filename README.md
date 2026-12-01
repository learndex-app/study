# LearnDex

A local-first, sentence-based language study app. Learner progress lives in
`localStorage`; all linguistic content is JSON-driven and validated at load
time. There is no backend, account, or game mechanics.

## Run

```bash
npm install
npm run dev
```

Other commands: `npm test`, `npm run typecheck`, `npm run build`.

## Architecture

- `src/types/` — shared TypeScript contracts (card, deck, profile, SRS).
- `data/` — static content split for backend compatibility:
  `languages.json`, `learning-profile.json`, `decks/<lang>/<level>.json` and
  `cards/<lang>/<level>/<deck>.json`. `data/index.ts` uses
  `import.meta.glob` to load **only the selected target language** on demand
  and validates everything with Zod; invalid records are reported in the UI.
- `src/services/fsrs/` — FSRS scheduling via `ts-fsrs`; no scheduling logic
  lives in UI components. `src/services/review/` writes the next FSRS state
  and a review log in one IndexedDB transaction.
- `src/db/` — Dexie/IndexedDB stores for profiles, card progress, review logs,
  deck progress, study sessions and settings. Static content is never copied
  into the database.
- `src/features/study/` — queue construction (due reviews first, then the
  daily new-card quota), study reducer, and the session hook.
- `src/components/` — reusable flashcard, sentence, token, grammar, layout
  and UI components. Colors for `visualGroup` are CSS classes in
  `src/styles/globals.css`, never values inside card JSON.
- `src/lib/storage.ts` — versioned `localStorage` keys, schema-checked reads,
  legacy progress migration, and reset. Static content and user progress are
  deliberately separate.

### First run

With no saved profile in IndexedDB, the app opens a 5-step onboarding wizard
(languages, daily goals, study view, FSRS settings, review) and writes the
profile/settings only at the end. It is not shown again on later visits.

## Interface language

The app UI follows `motherLanguage` (the Main language from onboarding).
Messages live in `src/i18n/messages/<code>.json` for ro, en, tr, fr, it, es,
de, pl, ar, nl, fi and sv. English is the fallback, placeholders such as
`{count}` are preserved, and Arabic switches the document to RTL. Changing the
Main language in onboarding or Settings updates the UI immediately. Help icons
open a visible, clickable tooltip that works on touch devices.

## Language roles

`motherLanguage`, `targetLanguage`, and `explanationLanguage` are independent
and editable in Settings. UI lookups go through `pickTranslation()` with a
fallback chain: profile explanation language → card's authored explanation
language → first available value. No component hardcodes Romanian, English or
Turkish.

### Progress semantics

Daily progress, streaks and review totals are scoped to the currently selected
target language; review logs and study sessions record that language too.
Decks show studied/total counts, a progress bar while in progress, and a green
check when complete. The Achievements card aggregates completed decks and
studied cards. Each deck can be selected/deselected: an empty selection means
"study all decks", otherwise only selected decks enter the queue. The
daily quota itself is still a single profile-level setting shared by all
languages. The dashboard's **Due reviews** and **New cards** counters are
clickable and start focused review-only or new-only sessions.

Card content contains no scheduling state. Each profile/card has an FSRS state
in IndexedDB (`cardProgress`), and every rating appends to `reviewLogs` in the
same transaction. Content edits therefore never reset learning history.
Sessions and settings also live in IndexedDB. `navigator.storage.persist()` is
requested on startup, and Settings can export/restore a JSON backup of all
mutable user data.

## Adding content

Create `data/cards/<lang>/<level>/<deck-id>.json` (an array of cards), list
the same ids in `data/decks/<lang>/<level>.json`, and make sure every token
id referenced by `segments`, `grammar` and `sentenceAnalysis` exists. Every
translated field (`context.description`, `sentence.translation`,
`sentence.literalTranslation`, token `translations`/`notes`, grammar
`title`/`description` and analysis descriptions) must contain **all language
codes** from `languages.json`. Adding a language later means adding it to the
registry and filling that key; no UI code changes are needed.

The starter corpus has 380 decks / 2280 cards across ten target languages:
English, Romanian, French, Italian, Spanish, German, Polish, Dutch, Finnish and Swedish.
Each language has A1–B2, 38 decks per language (scenario decks plus one
"Grammar through Sentences" deck per level), and 6 cards per deck. New scenario
decks include Time, Dates & Numbers, Phone Calls & Messages, Feelings &
Emotions and Technology & Internet, alongside the topics from
`docs/sample_deck_hierarchy.md`.

Every translation map contains genuine, language-specific text in all 12
explanation languages: ro, en, tr, fr, it, es, de, pl, ar, nl, fi, sv. Arabic is
also supported as an RTL Main language for the app UI. A native-speaker review
is still recommended before serious study.

## Brand assets

- `public/logo.svg` — app mark (stacked sentence cards, semantic token colours, completion check).
- `public/logo-full.svg` / `public/logo-full-dark.svg` — mark plus wordmark for light/dark backgrounds.
- `scripts/icon.svg` — source used by `npm run generate:icons` for PWA PNG icons.

## Public site

The study app lives at `/study`. The public pages are `/`, `/features`, `/blog`
and `/pricing`, with a shared site nav (logo, Features, Blog, Start Now). The
PWA install banner appears only in the study shell.

All copy — study and site — lives in `src/i18n/messages/<code>.json`. Site
routes carry the language and translated slugs: `/en/features` →
`/tr/ozellikler`, `/en/blog/english-title` → `/fr/blog/french-title`. The
`study` route stays fixed. See `docs/phase4.md` for the phased plan.

There is also a Main × Target cross map: each Main language has a "Learn X for
free" page for the eight other target languages, e.g.
`/en/learn-italian-for-free` or `/en/learn-spanish-for-free`. Slugs are built
from the localized phrase in the Main language. These pages reuse the study
app's sentence display, word
breakdown, sentence diagram and grammar notes with explanations in the Main
language. The site footer has a dedicated column linking them.

Blog posts live in `data/blog/YYYY/MM/<title>-<lang>.md`; files sharing a
`key` are translations of the same post, each with its own `slug`. The build
collects them into `data/blog-posts.json`. Each markdown translation gets
its own dark editorial WebP cover with a token/diagram motif and a language
badge; regenerate them with `npm run thumbs`.
writes `dist/sitemap.xml` with `lastmod`, `changefreq`, `priority` and full
hreflang alternates, and can submit changed URLs to IndexNow when
`INDEXNOW_KEY` and `SITE_URL` are set. The 30-day editorial plan with titles and
excerpts in all 12 site languages is in `docs/blog-plan.md`.

Analytics is opt-in. Set `GA4_PROPERTY` (or `VITE_GA4_PROPERTY`) in `.env` to
a GA4 measurement ID to enable `vanilla-cookieconsent` and gtag.js; when it is
empty, no banner, cookies or network requests to Google are added. Consent
defaults are denied and can be changed from the footer's "Cookie preferences"
link. See `.env.example`.

Every public route has a localized `<title>`, meta description, canonical URL,
a visible FAQ section and `FAQPage` + `WebPage` + `WebSite` + `Organization`
JSON-LD (blog posts also get `Article`). `src/lib/seo.ts` applies these on
client navigation; the build also renders every public page with React SSR
(`src/ssr/prerender.tsx`) into `dist/` so crawlers without JavaScript see the
complete page, not just metadata. Override the site URL with `VITE_SITE_URL` /
`SITE_URL`.

Localized Terms of Use and Privacy Policy pages live at `/{lang}/terms` and
`/{lang}/privacy` (with translated slugs) and are linked from the footer. They
state that LearnDex — the name comes from "learn decks" — is a free,
volunteer-built tool that does not guarantee language learning and is not a
certification programme. The application source code is licensed under
AGPL-3.0-only (`LICENSE`); learning content is released under CC BY-NC 4.0
(non-commercial, with attribution to LearnDex); see `CONTENT-LICENSE.md`.
Third-party assets and dependencies keep their own licences.

## Install on mobile

The app is installable as a PWA. `public/manifest.webmanifest` plus a minimal
service worker (`public/sw.js`) provide offline app-shell caching. On Android,
Chrome's `beforeinstallprompt` is captured and shown as an in-app install
banner. On iOS Safari (which has no install event), the banner opens a short
"Share → Add to Home Screen" guide. The banner can be dismissed and won't
reappear; it also hides itself in standalone mode. App icons are generated from
`scripts/icon.svg` with `npm run generate:icons`.

## Pronunciation

Pronunciation uses only local neural [Piper](https://github.com/OHF-Voice/piper1-gpl)
voices — browser speech synthesis is not used. The Piper phonemizer runtime is
bundled under `public/tts/`; ONNX Runtime uses its own default runtime path.
Voice packs are cached in OPFS and need no network after the first download.

The available voices are a static catalog in `src/tts/models.ts` (for Romanian:
Mihai and Liana), each with a hard-coded Hugging Face repo. Users only pick a
voice by name. Settings shows voice packs for the currently active target
language. If the pack is missing, the Speak badge on a card is disabled and
tapping it opens Settings with a "download the voice first" warning. Playback
uses a standard `<audio>` element (reliable on mobile browsers); Slow/Normal/Fast
sets `playbackRate`, which also shifts pitch slightly.

## Keyboard controls

Space reveals, `1` Again, `2` Hard, `3` Good, `4` Easy, and `Esc` closes a word
detail panel. Shortcuts are ignored while typing in form fields. Reduced
motion is honored for flips, slides and highlights.
