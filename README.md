# Royal Destination Wedding Invitation Website

A static, mobile-responsive royal destination wedding invitation recreated from an **REA (`rea-agents`)** analysis of `https://dipenshreya.dilseinvite.in/`.

See [REA-ANALYSIS.md](./REA-ANALYSIS.md) for the complete reverse-engineering evidence ledger, architecture breakdown, and observed vs. recreated design notes.

## Project Structure

- `index.html` — Semantic 9-stage invitation structure (Curtain Cover, Hero Card, Save the Date Scratch Reveal, 9-Event Timeline, 3D Coverflow Gallery, 6 Function Cards, Arched Farewell Card, Travel & Map, RSVP).
- `assets/css/style.css` — Cream, espresso, and antique gold palette (`#F9F6F0`, `#32241C`, `#D4A03C`), `Great Vibes` + `Playfair Display` + `Montserrat` typography, 3D curtain parting, coverflow transforms, and responsive breakpoints (`768px`, `640px`).
- `assets/js/config.js` — Single configuration file (`window.WEDDING_CONFIG`) for couple names, lineage, dates, timeline events, functions, travel contacts, map URLs, RSVP settings, and optional video/audio overrides.
- `assets/js/main.js` — Interactive petals canvas, Web Audio Raag Bhupali ambient synthesizer (with external MP3 support), curtain intro controller, HiDPI metallic gold scratch card, 3D coverflow carousel, IntersectionObserver video playback, RSVP validation + `localStorage` + WhatsApp link + confetti, and GSAP `ScrollTrigger` reveals.
- `assets/images/` — Bespoke generated wedding invitation artwork (`ganesh.png`, `save-the-date-bg.png`, `farewell-palace.png`, `gallery-1.png`–`4.png`).

## Running Locally

Serve the folder over HTTP (required for clean canvas/audio behavior):

```powershell
npx --yes serve -l 4173 d:\jenny
```

Then open `http://localhost:4173` in your browser.

## Customizing Content & Media

1. **Couple, Events, Travel & WhatsApp RSVP:** Edit `assets/js/config.js` (`window.WEDDING_CONFIG`).
2. **Photos:** Replace files in `assets/images/` or update image paths under `WEDDING_CONFIG.gallery.images`.
3. **Optional Intro Videos / Music MP3:** Set `WEDDING_CONFIG.media.introVideoDesktop`, `introVideoMobile`, and `bgMusicSrc` in `assets/js/config.js`. When left blank, the invitation uses its built-in 3D parting velvet drapes and Web Audio ambient chimes.
4. **Optional Backend RSVP Endpoint:** Set `WEDDING_CONFIG.rsvp.rsvpEndpoint` (e.g., `/api/rsvp`) to POST JSON submissions automatically in addition to `localStorage` and WhatsApp formatting.
