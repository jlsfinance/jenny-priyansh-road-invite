# REA Analysis — Temple Arch Invitation (`temple-arch-invite`)

- **Reference Source:** `https://sanjay-srija.dilseinvite.in/` (inspected interactively from open Antigravity browser session)
- **Recreated Target:** Personalized static wedding invitation for **Jenny & Priyansh** (`15 & 16 February 2027`, **Arawali Ananta, Sadadi (Sadri), Rajasthan**)

## Static & Semantic Verification
- **REA Command:** `rea analyze-javascript-application <worktree>`
- **Evidence ID:** `ev_ddcacef515a7f5baea2871e5dbabaa0c2acc3067b2b623827fd054b779db22b5`
- **Root Artifact SHA-256:** `5be0d1b6482d7087c47a8763fac688af60fcc396c6767924dd84a00638de8919`
- **Parse Failures:** `0`
- **Integrity Contradictions:** `[]`
- **Security Findings:** `0`

## Key Architectural & Design Matches
1. **Carved Temple Arch Hero:** Centered mobile-first column (`520px`) flanked by a warm blurred outer canvas, cusped sandstone arch, brass bells, jasmine garlands, central `ॐ` filigree suspension, and falling cherry blossom petals.
2. **Midnight Navy `THE WEDDING` & Scratch Card:** HTML5 `<canvas>` metallic gold scratch reveal (`pointerdown`/`pointermove` + tap fallback) revealing `15 & 16 February 2027 · Arawali Ananta, Sadadi`, live countdown, directions link, and `.ics` download.
3. **Interactive Akshintalu Shower:** `SHOWER BLESSINGS` launches particle bursts of sacred turmeric rice and blossoms while incrementing a persisted blessing counter.
4. **Five Celebrations + Detail Modal + Lotus RSVP:** 5 event cards with modal inspection, guest stepper, event checkboxes, `localStorage` persistence, and WhatsApp RSVP composer.
