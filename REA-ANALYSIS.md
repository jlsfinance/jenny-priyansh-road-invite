# REA Reverse-Engineering Report: `https://deeptiwedspratik.dilseinvite.in/` ("The Golden Thread")

## 1. Evidence Ledger

- **REA Operation:** `rea inspect-web-page` (`--observation-ms 1200 --include-script-sources --include-accessibility-text --include-storage-keys`)
- **Evidence ID:** `ev_4915d0ad310394476c96f04d96975d305d04881e0d2faf0dd4e7dda531280d78` (`observed`, HTTP 200)
- **Observed Structure:** 1,156 DOM nodes, 13 first-party resources, 2 modular scripts (`config.js` + `app.js`), 2 stylesheets (`theme.css` + `book.css`), and Lenis smooth scroll (`lenis@1.1.13`).

## 2. Observed Architecture & Interactive Systems

1. **Wax-Seal Envelope Gate (`#gate`):** Fullscreen deep rose/burgundy velvet cover (`#8C4B5B` / `#5E2F3A`), animated 3D flap (`rotateX(180deg)`), pulsing embossed monogram wax seal (`#openInvite`), and quiet entry button (`#openQuiet`).
2. **Split-Landscape Hero (`#hero`):** Dual illustrated SVG backdrops with dynamically plotted glowing string lights (`path.lights`), arched ivory-and-gold hero crest, and animated metallic foil gradients.
3. **Interactive Storybook Deck (`#book`):** 3D perspective desktop page-turner & touch-snap mobile deck with golden progress thread (`#threadFill`), pagination dots, keyboard arrow support, photo lightbox (`#lightbox`), and petal shower on the final page.
4. **Dual Scratch Cards & Countdown (`#dates`):** Rose-gold metallic canvas overlays (`destination-out` brush + fallback `reveal` button) unlocking a live second-by-second countdown (`#countdown`).
5. **3D Flip Event Cards & `.ics` Export (`#events`):** Grouped event cards flipping 180° on click/Enter/Space to reveal timings, venue, notes, and Google Maps directions, paired with a client-side RFC 5545 `.ics` calendar download (`#addCal`).
6. **Formal Invitation Card & Audio Engine (`#invite-sec`, `#music`):** Filigree-framed invitation card with flickering oil lamps plus external MP3 playback with built-in Web Audio Raga Mohanam / Bhoopali flute & tanpura fallback.

## 3. Customization in This Branch (`golden-thread-invite`)

Recreated cleanly for **Jenny & Priyansh**, **15 & 16 February 2027**, **Arawali Ananta, Sadadi (Sadri), Rajasthan**, with local `assets/images/*.png` artwork and local `assets/audio/kesariya.mp3` (starting at 6s, volume 0.55) — zero external hotlinks.
