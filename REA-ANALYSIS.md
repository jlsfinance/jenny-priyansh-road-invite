# REA Reverse-Engineering Report: `https://dipenshreya.dilseinvite.in/`

This document records the reverse-engineering findings obtained using **REA (`rea-agents@6.7.0`)** and browser runtime observation, separating **directly observed / derived evidence** from **deliberate architectural improvements and placeholder content** used in this workspace recreation.

---

## 1. Evidence Ledger & Methodology

| Stage | REA / Observation Operation | Evidence ID / Reference | Confidence | Scope & Key Outcome |
| :--- | :--- | :--- | :--- | :--- |
| Target Discovery | `rea list-browser-targets` | `ev_32c331b837a9b7681c657e512e1b5f17bcb2ea0bbe9523f27fac5cafc58c1a93` | `observed` | Listed single HTTP(S) page target `https://dipenshreya.dilseinvite.in/` (title: *Dipen & Shreya — Wedding Invitation \| Bhanwar Singh Palace, Pushkar*). |
| Passive Browser Inspection | `rea inspect-web-page` (`--observation-ms 2500 --include-script-sources --include-accessibility-text --include-storage-keys --include-console-text`) | `ev_fef0086af3d811f3c09bb8a7fdaf29aa03c0580abbf09b9c91fdf999d90020e0` | `observed` | Captured 1,256 DOM nodes, 14 first-party resources, full script source `assets/js/main.js` (33,539 bytes), and initial storage state (empty `localStorage` / `sessionStorage`). |
| Static JS Application Analysis | `rea analyze-javascript-application` | `ev_8f5cdab8da42424be7a2ab6d5aa47a72cf94118c6d2d4bdf1a6853c9d62930b7` | `derived` | Parsed `main.js` statically as inert syntax. Confirmed classic browser script (`is_module: false`), zero Electron `BrowserWindow`/IPC/native bindings, and complete client-side DOM orchestration. |
| Interactive Visual Verification | Headless browser inspection | Visual walkthrough across desktop (`1280×800`) & mobile (`390×844`) | `observed` | Exercised curtain open/skip, music toggle, interactive scratch canvas, 3D gallery carousel, function video cards, venue map, and RSVP form structure. |

### Limitations Recorded by REA
- Passive CDP inspection omits credential header values and does not establish execution coverage across untouched branches before user interaction.
- Static JavaScript analysis parses AST literals without executing bundle code; dynamic runtime behavior is corroborated against the interactive browser walkthrough.

---

## 2. Observed Technical Stack & Resource Inventory

- **Document Architecture:** Static multi-section HTML5 single-page invitation (`1,256` DOM nodes).
- **UI & Typography Libraries:**
  - Bootstrap `5.3.3` (`bootstrap.min.css`) & Bootstrap Icons `1.11.3`
  - Google Fonts: `Great Vibes` (script accents), `Playfair Display` (400–700 + italic editorial headings/body), `Montserrat` (300–700 metadata & utility UI)
  - Custom stylesheet (`assets/css/style.css`)
  - GSAP + `ScrollTrigger` for entrance and scroll reveals; `canvas-confetti` for RSVP submission celebration
- **Observed Media Assets on Target:**
  - Intro video pair switched by viewport `< 768px` (`ds_intro_mobile.mp4` / `ds_intro_desktop.mp4`)
  - Background music (`kesariya.mp3`) on `<audio id="wedding-bg-audio">`
  - Static images (`ganeshji2.png`, `scratch_desktop_bg.png`, `new_scratch_mobile_bg.png`, `gallery/2.jpg`–`5.jpg`, `bhanwar.webp`)
  - 6 looping vertical MP4 cards (`final_haldi.mp4`, `final_arabic_night.mp4`, `final_rajasthani_mela.mp4`, `final_phere.mp4`, `final_baraat.mp4`, `final_reception.mp4`)

---

## 3. Rendered Page Sections (8 Primary Sections)

Although `style.css` and `main.js` contain legacy/unused selectors for `.couple-reveal-section` (`#couple`), `.family-section`, `.moments-section`, and `.site-footer`, **only these 8 sections are rendered in the live DOM**:

1. **Curtain Intro Overlay (`#curtain-intro`):** Full-viewport `100vw × 100svh` gate (`z-index: 99999`, `#1A1412`) locking scroll (`html.locked-scroll, body.locked-scroll` + `wheel`/`touchmove` prevention), showing a pulsing glowing white heart circle (`#open-invitation-btn`) and top-right `SKIP >` pill (`#curtain-skip-btn`).
2. **Hero Name Reveal (`.hero-reveal-screen`):** Warm cream (`#F9F6F0`) viewport hosting a frosted glass double-bordered card (`max-width: 820px`, `1.5px solid #D4A03C` outer + `8px` inset dashed gold inner border), Ganesha emblem, mantra (`|| श्री गणेशाय नमः ||`), parents/grandparents/couple hierarchy, gold divider, and bouncing `SCROLL DOWN` indicator.
3. **Save the Date — Scratch Reveal (`#save-the-date`):** Full-bleed palace twilight backdrop with dark scrim, bottom-aligned typography, and a `min(92vw, 440px) × 120px` metallic gold `<canvas id="scratch-canvas">` erased via pointer drag (`destination-out`, 38% clear threshold) to reveal a frosted espresso date card (`24 to 26 December 2026` / `Pushkar - Rajasthan`) plus a petal gust.
4. **Wedding Timeline (`#timeline`):** Centered vertical spine (`max-width: 680px`) with alternating left/right event rows on desktop (collapsing to `left: 24px` spine below `768px`) and `48px` gold-bordered circular emoji nodes across 9 chronological events.
5. **Our Gallery (`#gallery`):** Sky-tinted radial gradient (`#F9F6F0 → #E8F0F7 → #F9F6F0`) hosting a `perspective: 1200px` 3D coverflow carousel (4 cards, center active gold-glow card + rotated `±15deg`/`±25deg` side cards, prev/next buttons, touch swipe, pagination dots).
6. **The Functions (`#functions`):** Wrapping flex grid (`gap: 24px`, `340px` cards on desktop) displaying 6 vertical event showcase cards.
7. **Farewell with Blessings (`#farewell`):** Arched palace frame (`border-radius: 150px 150px 22px 22px`, `max-width: 820px`) over palace imagery with a 3-column frosted dark brunch schedule box (`On / Saturday`, `26th / DECEMBER 2026`, `Morning / 08:00 – 11:00 AM`) and venue/closing blessing.
8. **Venue & Travel (`#venue`) + RSVP (`#rsvp`):**
   - `#venue`: 2-column `.travel-details` card (Airport, Railway, Weather on left; clickable `tel:` contact cards on right) + `800×340px` map embed and `GET DIRECTIONS` link.
   - `#rsvp`: Warm parchment `#F3EDE4` section (`max-width: 460px`), 4-field RSVP form (`name`, `phone`, `guests`, `message`) that persists to `localStorage`, optionally submits JSON, fires confetti, shows a confirmation state, and opens a pre-filled WhatsApp RSVP message.

---

## 4. Extracted `main.js` Subsystems (9 Controllers)

1. `initPetalsCanvas()` — Full-screen `z-index: 99`, `pointer-events: none` canvas animating organic cubic-bezier rose/marigold/jasmine/gold petals with 3D `cos(rotX)`/`cos(rotY)` flutter plus `window.blowCelebrationFlowers(count)` and `window.triggerScratchPetalGust(count)`.
2. `initMusicToggle()` — Syncs `.is-playing`, `aria-pressed`, `aria-label`, and `document.visibilitychange` auto-pause/resume on `#music-toggle-btn`.
3. `initCurtainIntro()` — Locks scroll, triggers playback/transition, reveals `#music-toggle-btn.is-visible`, unlocks scroll, runs `animateHeroNames()` GSAP timeline, and fires celebration petals.
4. `initSaveDateScratchCard()` — HiDPI metallic gold canvas with interpolated stroke erasing, alpha coverage polling (`>= 38%`), GSAP dissolve, and petal burst.
5. `init3DCoverflowCarousel()` — Modular coverflow math supporting wrap-around `diff`, responsive mobile offsets (`±105px` / `±165px` vs `±210px` / `±360px`), direct card click, prev/next controls, dots, and touch swipe (`>35px`).
6. `initFunctionVideos()` — `IntersectionObserver` (`threshold: 0.35`) auto-play/pause per function card.
7. `initRSVPForm()` — Validation, `localStorage` persistence, best-effort `fetch` POST, confetti burst, success UI swap, and `wa.me` deep link.
8. `initGSAPScrollAnimations()` — `ScrollTrigger` reveals gated by `prefers-reduced-motion: reduce`.
9. `weddingData` — Central configuration object for couple, date, venue, and WhatsApp values.

---

## 5. Design Tokens (`:root`)

- **Palette:** `--background: #F9F6F0`, `--card: #F3EDE4`, `--muted: #EBE3D8`, `--border: #E5DDD1`, `--foreground: #32241C`, `--muted-foreground: #8C7D73`, `--gold: #D4A03C`, `--gold-light: #E7CCA0`, `--gold-dark: #A97A22`, `--gold-gradient: linear-gradient(135deg, #F3E2C4 0%, #D4A03C 50%, #A97A22 100%)`.
- **Fonts:** `'Great Vibes', cursive`, `'Playfair Display', Georgia, serif`, `'Montserrat', sans-serif`.
- **Radii & Shadows:** `--radius-sm: 8px`, `--radius-md: 16px`, `--radius-lg: 24px`, `--radius-pill: 50px`; soft espresso shadows (`rgba(50, 36, 28, ...)`).

---

## 6. Observed Live Quirks vs. Recreation Improvements

| Area | Observed on Live Site | Recreation Design Choice |
| :--- | :--- | :--- |
| **Media & Privacy** | Proprietary MP4/MP3/PNG assets & real personal names/phone numbers on `dilseinvite.in` | All 7 images generated originally in `assets/images/`; customizable placeholder couple (`Aarav & Meera`) and placeholder phone numbers (`+91 98000 11111`) in `assets/js/config.js`; zero hotlinking. |
| **Curtain & Audio Out-of-the-Box** | Requires external `ds_intro_*.mp4` and `kesariya.mp3` files | Built-in animated 3D parting royal velvet curtains + Web Audio API Raag Bhupali ambient chime synthesizer work immediately offline/locally, while optional video/MP3 paths in `config.js` remain 100% supported. |
| **Function Cards** | 6 looping MP4 videos (`display: none` fallback titles) | 6 bespoke animated CSS/HTML royal event cards (with matching dates, timings, venues, attire hints, shimmer effects, and optional `<video>` support via `config.js`). |
| **Hero Scroll Target** | Linked to `#couple`, which does not exist in the live DOM | Fixed `#hero` scroll cue to target `#save-the-date` cleanly. |
| **Google Maps Embed** | Logged `PLACES_GET_PLACE: PERMISSION_DENIED` console error | Uses clean keyless Google Maps embed URL (`output=embed`) with zero API error noise. |
| **RSVP Backend Request** | Unconditionally `fetch("php/submit_rsvp.php")` (404s on static hosting) | Gated behind optional `WEDDING_CONFIG.rsvp.rsvpEndpoint`; works cleanly on static hosts with `localStorage` + WhatsApp link + Reset button. |
