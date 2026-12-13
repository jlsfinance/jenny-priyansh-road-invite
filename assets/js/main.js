/**
 * ==========================================================================
 * MAIN.JS — Royal Destination Wedding Invitation Engine
 * Reconstructed from REA evidence & modernized for static/config-driven use
 * ==========================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.WEDDING_CONFIG || {};
  hydrateFromConfig(cfg);
  initExperience(cfg);
  initPetalsCanvas();
  const audioController = initMusicToggle(cfg);
  initCurtainIntro(cfg, audioController);
  initSaveDateScratchCard();
  initCapturedMomentsCarousel();
  initFunctionVideos();
  initRSVPForm(cfg);
  initGSAPScrollAnimations();
});

/* ==========================================================================
   0. CONFIG HYDRATION
   ========================================================================== */
function setText(id, value) {
  const el = document.getElementById(id);
  if (el && typeof value === "string") {
    el.textContent = value;
  }
}

function hydrateFromConfig(cfg) {
  if (cfg.pageTitle) document.title = cfg.pageTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && cfg.metaDescription) {
    metaDesc.setAttribute("content", cfg.metaDescription);
  }

  // Hero section
  setText("hero-mantra", cfg.auspiciousMantra);
  setText("hero-host-one", cfg.hostsDisplay?.firstName);
  setText("hero-host-two", cfg.hostsDisplay?.secondName);
  setText("hero-invite-lead", cfg.inviteLead);
  setText("hero-groom-name", cfg.groom?.displayName);
  setText("hero-groom-lineage", cfg.groom?.lineage);
  setText("hero-bride-name", cfg.bride?.displayName);
  setText("hero-bride-lineage", cfg.bride?.lineage);
  setText("hero-blessing-text", cfg.blessingText);

  // Save the Date
  setText("std-eyebrow", cfg.saveTheDate?.eyebrow);
  setText("std-couple-title", cfg.saveTheDate?.coupleTitle);
  setText("std-dates-line", cfg.saveTheDate?.datesLine);
  setText("std-city-line", cfg.saveTheDate?.cityLine);
  setText("scratch-hint-text", cfg.saveTheDate?.hintText);
  setText("scratch-passed-msg", cfg.saveTheDate?.revealedMessage);

  // Timeline
  setText("timeline-eyebrow", cfg.timeline?.eyebrow);
  setText("timeline-title", cfg.timeline?.title);
  const timelineList = document.getElementById("timeline-list");
  if (timelineList && Array.isArray(cfg.timeline?.events)) {
    timelineList.replaceChildren();
    cfg.timeline.events.forEach((evt) => {
      const row = document.createElement("div");
      row.className = `timeline-event-row ${evt.side === "left" ? "row-left" : "row-right"}`;

      const badge = document.createElement("div");
      badge.className = "timeline-node-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = evt.emoji || "✨";

      const slot = document.createElement("div");
      slot.className = "timeline-card-slot";

      const card = document.createElement("article");
      card.className = "timeline-card";

      const title = document.createElement("h3");
      title.className = "timeline-event-title";
      title.textContent = evt.title;

      const meta = document.createElement("p");
      meta.className = "timeline-event-meta";
      meta.textContent = evt.dateTime;

      card.append(title, meta);
      if (evt.venue) {
        const venue = document.createElement("p");
        venue.className = "timeline-event-venue";
        venue.textContent = evt.venue;
        card.appendChild(venue);
      }
      slot.appendChild(card);
      row.append(badge, slot);
      timelineList.appendChild(row);
    });
  }

  // Gallery
  setText("gallery-eyebrow", cfg.gallery?.eyebrow);
  setText("gallery-title", cfg.gallery?.title);
  const galleryTrack = document.getElementById("gallery-cards-track");
  if (galleryTrack && Array.isArray(cfg.gallery?.images)) {
    galleryTrack.replaceChildren();
    cfg.gallery.images.forEach((item) => {
      const card = document.createElement("article");
      card.className = "gallery-card";

      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.src = item.src;
      img.alt = item.alt || "Wedding moment";

      card.appendChild(img);
      galleryTrack.appendChild(card);
    });
  }

  // Functions
  setText("functions-eyebrow", cfg.functions?.eyebrow);
  setText("functions-title", cfg.functions?.title);
  const functionsGrid = document.getElementById("functions-grid");
  if (functionsGrid && Array.isArray(cfg.functions?.cards)) {
    functionsGrid.replaceChildren();
    cfg.functions.cards.forEach((fn) => {
      const card = document.createElement("article");
      card.className = `function-card-item ${fn.theme || "theme-carniwal"}`;

      const art = document.createElement("div");
      art.className = "function-art";
      art.setAttribute("aria-hidden", "true");
      card.appendChild(art);
      if (fn.videoSrc) {
        const video = document.createElement("video");
        video.className = "function-bg-video";
        video.src = fn.videoSrc;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";
        art.appendChild(video);
      }

      const arch = document.createElement("div");
      arch.className = "function-card-arch";

      const kicker = document.createElement("p");
      kicker.className = "function-kicker";
      kicker.textContent = fn.kicker || "";

      const titleBlock = document.createElement("div");
      titleBlock.className = "function-title-block";
      const h3 = document.createElement("h3");
      h3.textContent = fn.title || "";
      titleBlock.appendChild(h3);
      if (fn.subtitle) {
        const sub = document.createElement("p");
        sub.className = "function-subtitle";
        sub.textContent = fn.subtitle;
        titleBlock.appendChild(sub);
      }

      const metaBox = document.createElement("div");
      metaBox.className = "function-meta-box";
      const dateLine = document.createElement("p");
      dateLine.className = "function-meta-line";
      dateLine.textContent = fn.date || "";
      const timeLine = document.createElement("p");
      timeLine.className = "function-meta-line";
      timeLine.textContent = fn.time || "";
      metaBox.append(dateLine, timeLine);
      if (fn.venue) {
        const venuePill = document.createElement("span");
        venuePill.className = "function-venue-pill";
        venuePill.textContent = fn.venue;
        metaBox.appendChild(venuePill);
      }

      arch.append(kicker, titleBlock, metaBox);
      if (fn.attire) {
        const attire = document.createElement("p");
        attire.className = "function-attire";
        attire.textContent = `Attire: ${fn.attire}`;
        arch.appendChild(attire);
      }
      card.appendChild(arch);
      functionsGrid.appendChild(card);
    });
  }

  // Farewell
  setText("farewell-title", cfg.farewell?.title);
  setText("farewell-subtitle", cfg.farewell?.subtitle);
  setText("farewell-monogram", cfg.farewell?.coupleMonogram);
  setText("fw-day-label", cfg.farewell?.schedule?.dayLabel);
  setText("fw-day-value", cfg.farewell?.schedule?.dayValue);
  setText("fw-date-num", cfg.farewell?.schedule?.dateNum);
  setText("fw-month-year", cfg.farewell?.schedule?.monthYear);
  setText("fw-time-label", cfg.farewell?.schedule?.timeLabel);
  setText("fw-time-value", cfg.farewell?.schedule?.timeValue);
  setText("fw-venue-eyebrow", cfg.farewell?.venueEyebrow);
  setText("fw-venue-title", cfg.farewell?.venueTitle);
  setText("fw-venue-note", cfg.farewell?.venueNote);
  setText("fw-closing-note", cfg.farewell?.closingNote);

  // Venue & Travel
  setText("venue-eyebrow", cfg.venue?.eyebrow);
  setText("venue-title", cfg.venue?.title);
  setText("venue-subtitle", cfg.venue?.subtitle);
  setText("travel-airport-title", cfg.venue?.airportTitle);
  setText("travel-airport-text", cfg.venue?.airportText);
  setText("travel-rail-title", cfg.venue?.railTitle);
  setText("travel-rail-text", cfg.venue?.railText);
  setText("travel-weather-title", cfg.venue?.weatherTitle);
  setText("travel-weather-text", cfg.venue?.weatherText);
  setText("travel-help-title", cfg.venue?.helpTitle);
  setText("venue-quote", cfg.venue?.quote);

  const contactsStack = document.getElementById("travel-contacts-stack");
  if (contactsStack && Array.isArray(cfg.venue?.contacts)) {
    contactsStack.replaceChildren();
    cfg.venue.contacts.forEach((contact) => {
      const link = document.createElement("a");
      link.className = "travel-contact-card";
      link.href = contact.href || "#";

      const name = document.createElement("span");
      name.className = "travel-contact-name";
      name.textContent = contact.name || "";

      const phone = document.createElement("span");
      phone.className = "travel-contact-phone";
      phone.textContent = contact.label || "";

      link.append(name, phone);
      contactsStack.appendChild(link);
    });
  }

  const mapIframe = document.getElementById("venue-map-iframe");
  if (mapIframe && cfg.venue?.mapsEmbedUrl) {
    mapIframe.src = cfg.venue.mapsEmbedUrl;
  }
  const directionsLink = document.getElementById("venue-directions-link");
  if (directionsLink && cfg.venue?.mapsDirectionsUrl) {
    directionsLink.href = cfg.venue.mapsDirectionsUrl;
  }

}

/* ==========================================================================
   1. CURTAIN INTRO & "OPEN THE INVITATION"
   ========================================================================== */
function initCurtainIntro(cfg, audioController) {
  const curtainIntro = document.getElementById("curtain-intro");
  const curtainVideo = document.getElementById("curtain-video");
  const openBtn = document.getElementById("open-invitation-btn");
  const skipBtn = document.getElementById("curtain-skip-btn");
  const root = document.documentElement;

  if (!curtainIntro) return;

  const preventIntroScroll = (event) => {
    if (document.body.classList.contains("locked-scroll")) {
      event.preventDefault();
    }
  };

  const lockIntroScroll = () => {
    root.classList.add("locked-scroll");
    document.body.classList.add("locked-scroll");
    window.addEventListener("wheel", preventIntroScroll, { passive: false });
    window.addEventListener("touchmove", preventIntroScroll, { passive: false });
  };

  const unlockIntroScroll = () => {
    root.classList.remove("locked-scroll");
    document.body.classList.remove("locked-scroll");
    window.removeEventListener("wheel", preventIntroScroll);
    window.removeEventListener("touchmove", preventIntroScroll);
  };

  lockIntroScroll();

  const hasCustomVideo = Boolean(cfg.media?.introVideoDesktop || cfg.media?.introVideoMobile);

  function getResponsiveVideoSrc() {
    if (window.innerWidth < 768) {
      return cfg.media?.introVideoMobile || cfg.media?.introVideoDesktop || "";
    }
    return cfg.media?.introVideoDesktop || cfg.media?.introVideoMobile || "";
  }

  let isOpened = false;

  if (curtainVideo && hasCustomVideo) {
    curtainVideo.classList.remove("d-none");
    const initialSrc = getResponsiveVideoSrc();
    if (initialSrc && !curtainVideo.src.includes(initialSrc)) {
      curtainVideo.src = initialSrc;
      curtainVideo.load();
    }

    window.addEventListener("resize", () => {
      if (!isOpened) {
        const expectedSrc = getResponsiveVideoSrc();
        if (expectedSrc && !curtainVideo.src.includes(expectedSrc)) {
          curtainVideo.src = expectedSrc;
          curtainVideo.load();
        }
      }
    });
  }

  const finishCurtainIntro = (immediate = false) => {
    if (curtainIntro.classList.contains("intro-hidden")) return;

    const musicBtn = document.getElementById("music-toggle-btn");
    if (musicBtn) musicBtn.classList.add("is-visible");

    const onRevealDone = () => {
      document.body.appendChild(document.getElementById("language"));
      curtainIntro.classList.add("intro-hidden");
      unlockIntroScroll();
      animateHeroNames(immediate);
      if (window.blowCelebrationFlowers) {
        window.blowCelebrationFlowers(45);
      }
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
    };

    if (immediate) {
      curtainIntro.style.opacity = "0";
      onRevealDone();
      return;
    }

    if (typeof gsap !== "undefined") {
      gsap.to(curtainIntro, {
        opacity: 0,
        duration: 0.75,
        ease: "power2.out",
        onComplete: onRevealDone
      });
    } else {
      curtainIntro.style.opacity = "0";
      setTimeout(onRevealDone, 750);
    }
  };

  const handleOpenInvitation = () => {
    if (isOpened) return;
    isOpened = true;

    audioController?.start();

    if (openBtn) {
      openBtn.style.transition = "opacity 0.35s ease, transform 0.35s ease";
      openBtn.style.opacity = "0";
      openBtn.style.transform = "scale(0.84)";
      openBtn.style.pointerEvents = "none";
    }

    if (curtainVideo && hasCustomVideo) {
      curtainVideo.muted = true;
      curtainVideo.playsInline = true;
      curtainVideo.addEventListener("ended", finishCurtainIntro, { once: true });
      curtainVideo.addEventListener("error", finishCurtainIntro, { once: true });
      curtainVideo.play().catch(() => {
        curtainIntro.classList.add("curtain-opening");
        setTimeout(finishCurtainIntro, 1300);
      });
      setTimeout(finishCurtainIntro, 5500);
    } else {
      // Built-in twin royal velvet curtain parting transition
      curtainIntro.classList.add("curtain-opening");
      setTimeout(finishCurtainIntro, 1250);
    }
  };

  if (openBtn) {
    openBtn.addEventListener("click", handleOpenInvitation);
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", () => {
      audioController?.start();
      finishCurtainIntro(true);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !curtainIntro.classList.contains("intro-hidden")) {
      finishCurtainIntro(true);
    }
  });
}

/* ==========================================================================
   2. MUSIC ON/OFF TOGGLE (EXTERNAL MP3 OR BUILT-IN AMBIENT SYNTH)
   ========================================================================== */
function initMusicToggle(cfg) {
  const bgAudio = document.getElementById("wedding-bg-audio");
  const musicBtn = document.getElementById("music-toggle-btn");
  if (!musicBtn) return null;

  const customSrc = cfg.media?.bgMusicSrc || "";
  let externalActive = Boolean(customSrc && bgAudio);
  if (externalActive) {
    bgAudio.preload = "none";
    bgAudio.src = customSrc;
    bgAudio.load();
  }

  let isPlaying = false;
  let userMuted = false;
  let pausedByVisibility = false;
  let hasAppliedStartOffset = false;
  let hasStartedPlayback = false;

  // Lightweight Web Audio API Raag Bhupali ambient chime synthesizer fallback
  let audioCtx = null;
  let synthTimer = null;
  let droneGain = null;
  const bhupaliScaleHz = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  let noteStep = 0;
  const scores = [
    [750, 0, 3, 2, 1, 0, 2, 4, 3],
    [320, 0, 2, 4, 5, 4, 3, 2, 1],
    [240, 0, 0, 3, 5, 0, 4, 3, 2],
    [570, 2, 4, 3, 5, 4, 2, 1, 0],
    [300, 3, 0, 3, 4, 5, 3, 4, 2],
    [660, 5, 4, 3, 1, 2, 3, 4, 3],
    [480, 0, 2, 3, 5, 7, 6, 4, 2],
    [900, 0, 3, 5, 4, 3, 2, 1, 0]
  ];
  let selected = -1;
  let fadeTimer;
  const soundButtons = Array.from(document.querySelectorAll(".function-card-item"), (card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "function-music";
    button.textContent = "♫";
    button.setAttribute("aria-pressed", "false");
    const label = () => {
      button.title = card.querySelector("h3").textContent.trim() + (isHindi() ? " • संगीत" : " music");
      button.setAttribute("aria-label", button.title);
    };
    label();
    document.addEventListener("languagechange", label);
    card.appendChild(button);
    button.onclick = () => {
      userMuted = false;
      selected = selected === index ? -1 : index;
      stopSynth();
      clearInterval(fadeTimer);
      if (selected < 0) {
        start();
        return;
      }
      if (bgAudio && !bgAudio.paused) {
        const before = bgAudio.volume;
        let step = 0;
        fadeTimer = setInterval(() => {
          bgAudio.volume = before * (1 - ++step / 12);
          if (step >= 12) {
            clearInterval(fadeTimer);
            bgAudio.pause();
          }
        }, 50);
      }
      startSynth();
    };
    return button;
  });

  function syncUiState(playing) {
    soundButtons.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(playing && selected === index));
    });
    isPlaying = playing;
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  }

  function playAmbientPluck(freq) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.85);
  }

  function startSynth() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      syncUiState(true);
      return;
    }

    try {
      if (!audioCtx) {
        audioCtx = new AudioContextClass();
        const droneOsc = audioCtx.createOscillator();
        droneGain = audioCtx.createGain();
        droneOsc.type = "sine";
        droneOsc.frequency.value = 130.81; // Soft Sa tanpura drone
        droneGain.gain.value = 0.0;
        droneOsc.connect(droneGain);
        droneGain.connect(audioCtx.destination);
        droneOsc.start();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      if (droneGain) {
        droneGain.gain.setTargetAtTime(0.018, audioCtx.currentTime, 0.25);
      }
      if (!synthTimer) {
        const [tempo, ...pattern] = scores[selected] || [1250, 0, 2, 3, 4, 5, 4, 3, 1];
        noteStep = 0;
        playAmbientPluck(bhupaliScaleHz[pattern[noteStep % pattern.length]]);
        synthTimer = window.setInterval(() => {
          noteStep += 1;
          playAmbientPluck(bhupaliScaleHz[pattern[noteStep % pattern.length]]);
        }, tempo);
      }
    } catch (_) {
      // Allow UI state update cleanly even if host disables audio output
    }
    syncUiState(true);
  }

  function stopSynth() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
    if (audioCtx && droneGain) {
      try {
        droneGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.15);
      } catch (_) {}
    }
    syncUiState(false);
  }

  function start() {
    if (userMuted) return;
    hasStartedPlayback = true;
    if (selected >= 0) return startSynth();
    if (externalActive) {
      const volume =
        typeof cfg.media?.bgMusicVolume === "number" ? cfg.media.bgMusicVolume : 0.55;
      const startOffset =
        typeof cfg.media?.bgMusicStartSec === "number" ? cfg.media.bgMusicStartSec : 6;
      bgAudio.volume = volume;
      if (!hasAppliedStartOffset && startOffset > 0) {
        hasAppliedStartOffset = true;
        if (bgAudio.readyState >= 1) {
          try {
            bgAudio.currentTime = startOffset;
          } catch (_) {}
        } else {
          bgAudio.addEventListener(
            "loadedmetadata",
            () => {
              try {
                bgAudio.currentTime = startOffset;
              } catch (_) {}
            },
            { once: true }
          );
        }
      }
      bgAudio.play().catch(() => {
        if (bgAudio.error) {
          externalActive = false;
          startSynth();
        }
      });
    } else {
      startSynth();
    }
  }

  function pause() {
    clearInterval(fadeTimer);
    bgAudio?.pause();
    stopSynth();
  }

  if (externalActive) {
    const syncExternal = () => {
      if (selected < 0) syncUiState(!bgAudio.paused);
    };
    bgAudio.addEventListener("play", syncExternal);
    bgAudio.addEventListener("playing", syncExternal);
    bgAudio.addEventListener("pause", syncExternal);
    bgAudio.addEventListener("error", () => {
      if (externalActive) {
        externalActive = false;
        if (hasStartedPlayback && !userMuted) {
          startSynth();
        }
      }
    });
    syncExternal();
  } else {
    syncUiState(false);
  }

  musicBtn.addEventListener("click", () => {
    if (isPlaying) {
      userMuted = true;
      pause();
    } else {
      userMuted = false;
      start();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (isPlaying) {
        pausedByVisibility = true;
        pause();
      }
    } else if (pausedByVisibility && !userMuted) {
      pausedByVisibility = false;
      start();
    }
  });

  return { start, pause };
}

function animateHeroNames(immediate = false) {
  const heroContent = document.querySelector(".hero-reveal-content");
  if (heroContent) {
    heroContent.style.visibility = "visible";
    heroContent.style.opacity = "1";
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (immediate || typeof gsap === "undefined" || prefersReducedMotion) {
    return;
  }

  const tl = gsap.timeline();
  tl.fromTo(
    ".hero-auspicious-symbol, .hero-grandparents-title",
    { opacity: 0, y: 14 },
    { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" }
  )
    .fromTo(
      ".hero-invite-lead",
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
      "-=0.25"
    )
    .fromTo(
      ".hero-groom-highlight",
      { opacity: 0, scale: 0.96, y: 14 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power3.out" },
      "-=0.2"
    )
    .fromTo(
      ".hero-reveal-screen .gold-divider-line",
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.4, ease: "power2.out" },
      "-=0.2"
    )
    .fromTo(
      ".hero-blessing-text, .hero-scroll-indicator",
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" },
      "-=0.2"
    );
}

/* ==========================================================================
   3. SAVE THE DATE — METALLIC GOLD FOIL SCRATCH CARD
   ========================================================================== */
function initSaveDateScratchCard() {
  const canvas = document.getElementById("scratch-canvas");
  const hintText = document.getElementById("scratch-hint-text");
  const passedMsg = document.getElementById("scratch-passed-msg");
  if (!canvas) return;

  const container = canvas.parentElement;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  let isScratching = false;
  let isRevealed = false;
  let lastX = null;
  let lastY = null;
  let cardWidth = 420;
  let cardHeight = 120;

  function renderScratchCover(w, h) {
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#F5E6C8");
    grad.addColorStop(0.2, "#D4A03C");
    grad.addColorStop(0.45, "#F7EBD2");
    grad.addColorStop(0.7, "#C59634");
    grad.addColorStop(1, "#8F6415");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const shimmer = ctx.createLinearGradient(0, 0, w, 0);
    shimmer.addColorStop(0, "rgba(255, 255, 255, 0)");
    shimmer.addColorStop(0.35, "rgba(255, 255, 255, 0.35)");
    shimmer.addColorStop(0.5, "rgba(255, 255, 255, 0.55)");
    shimmer.addColorStop(0.65, "rgba(255, 255, 255, 0.35)");
    shimmer.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 245, 220, 0.7)";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const fontSize = Math.max(15, Math.round(w * 0.046));
    ctx.font = `600 ${fontSize}px 'Playfair Display', Georgia, serif`;

    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    const hint = isHindi() ? "✨ यहाँ स्क्रैच करें ✨" : "✨ Scratch here ✨";
    ctx.fillText(hint, w / 2, h / 2 + 1);

    ctx.fillStyle = "#322014";
    ctx.fillText(hint, w / 2, h / 2);
  }

  function resizeScratchCanvas() {
    if (isRevealed || !container) return;

    const rect = container.getBoundingClientRect();
    cardWidth = Math.round(rect.width || 420);
    cardHeight = Math.round(rect.height || 120);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cardWidth * dpr);
    canvas.height = Math.round(cardHeight * dpr);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    renderScratchCover(cardWidth, cardHeight);
  }

  function scratchTo(x, y) {
    if (isRevealed) return;

    if (lastX === null || lastY === null) {
      lastX = x;
      lastY = y;
    }

    const dist = Math.hypot(x - lastX, y - lastY);
    const angle = Math.atan2(y - lastY, x - lastX);
    const step = 3;
    const steps = Math.max(1, Math.floor(dist / step));

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";

    for (let i = 0; i <= steps; i++) {
      const currX = lastX + Math.cos(angle) * (i * step);
      const currY = lastY + Math.sin(angle) * (i * step);
      ctx.beginPath();
      ctx.arc(currX, currY, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    lastX = x;
    lastY = y;

    if (window.triggerScratchPetalGust) {
      window.triggerScratchPetalGust(1);
    }

    checkScratchPercentage();
  }

  function getCoords(e) {
    const cRect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - cRect.left,
      y: clientY - cRect.top
    };
  }

  function checkScratchPercentage() {
    if (isRevealed) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sampleW = Math.round(cardWidth * dpr);
    const sampleH = Math.round(cardHeight * dpr);

    try {
      const imgData = ctx.getImageData(0, 0, sampleW, sampleH).data;
      let transparentCount = 0;
      const totalPixels = imgData.length / 4;

      for (let i = 3; i < imgData.length; i += 16) {
        if (imgData[i] === 0) {
          transparentCount += 4;
        }
      }

      const percentage = (transparentCount / totalPixels) * 100;
      if (percentage >= 38) {
        dissolveScratchLayer();
      }
    } catch (_) {}
  }

  function dissolveScratchLayer() {
    if (isRevealed) return;
    isRevealed = true;

    if (hintText) hintText.style.display = "none";
    if (passedMsg) passedMsg.classList.remove("d-none");

    if (typeof gsap !== "undefined") {
      gsap.to(canvas, {
        opacity: 0,
        scale: 1.04,
        duration: 0.7,
        ease: "power2.out",
        onComplete: () => {
          canvas.style.display = "none";
        }
      });
    } else {
      canvas.style.opacity = "0";
      setTimeout(() => {
        canvas.style.display = "none";
      }, 700);
    }

    if (window.blowCelebrationFlowers) {
      window.blowCelebrationFlowers(85);
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    isScratching = true;
    const pos = getCoords(e);
    lastX = pos.x;
    lastY = pos.y;
    scratchTo(pos.x, pos.y);
  });

  window.addEventListener("pointermove", (e) => {
    if (!isScratching) return;
    const pos = getCoords(e);
    scratchTo(pos.x, pos.y);
  });

  window.addEventListener("pointerup", () => {
    isScratching = false;
    lastX = null;
    lastY = null;
  });

  canvas.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      dissolveScratchLayer();
    }
  });

  window.addEventListener("resize", resizeScratchCanvas, { passive: true });
  document.addEventListener("languagechange", resizeScratchCanvas);

  resizeScratchCanvas();
  setTimeout(resizeScratchCanvas, 300);
  setTimeout(resizeScratchCanvas, 1000);
}

/* ==========================================================================
   4. FLUTTERING & CELEBRATION WEDDING FLOWER PETALS ENGINE
   ========================================================================== */
function initPetalsCanvas() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("petalsCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener(
    "resize",
    () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    },
    { passive: true }
  );

  const petalPalettes = [
    { color1: "#FF7700", color2: "#FFAA00", edge: "rgba(255, 120, 0, 0.9)" },
    { color1: "#FFB703", color2: "#FFD166", edge: "rgba(255, 190, 20, 0.85)" },
    { color1: "#C1121F", color2: "#780000", edge: "rgba(180, 20, 30, 0.9)" },
    { color1: "#E63946", color2: "#C9184A", edge: "rgba(230, 60, 80, 0.85)" },
    { color1: "#FFB3C1", color2: "#FF8FA3", edge: "rgba(255, 175, 190, 0.8)" },
    { color1: "#FFFFFC", color2: "#F4F1DE", edge: "rgba(240, 235, 220, 0.85)" },
    { color1: "#F3E2C4", color2: "#D4A03C", edge: "rgba(212, 160, 60, 0.9)" }
  ];

  const petals = [];
  const maxAmbient = window.innerWidth < 768 ? 38 : 60;

  function createPetal(burst = false, originX, originY) {
    const palette = petalPalettes[Math.floor(Math.random() * petalPalettes.length)];
    const size = Math.random() * 8 + 6;

    if (burst) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7 + 4;
      return {
        x: originX !== undefined ? originX : width * (0.35 + Math.random() * 0.3),
        y: originY !== undefined ? originY : height * 0.65,
        sizeX: size * (Math.random() * 0.4 + 0.8),
        sizeY: size * (Math.random() * 0.5 + 1.25),
        vx: Math.cos(angle) * speed + (Math.random() * 3 + 1.5),
        vy: Math.sin(angle) * speed - 4.5,
        rotX: Math.random() * Math.PI * 2,
        rotY: Math.random() * Math.PI * 2,
        rotZ: Math.random() * Math.PI * 2,
        rotXSpeed: (Math.random() - 0.5) * 0.09,
        rotYSpeed: (Math.random() - 0.5) * 0.09,
        rotZSpeed: (Math.random() - 0.5) * 0.06,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.04 + 0.02,
        swayAmp: Math.random() * 1.8 + 1.0,
        palette,
        opacity: 1,
        decay: Math.random() * 0.005 + 0.003,
        isBurst: true
      };
    }

    return {
      x: Math.random() * (width + 250) - 100,
      y: Math.random() * height - height,
      sizeX: size * (Math.random() * 0.4 + 0.8),
      sizeY: size * (Math.random() * 0.5 + 1.3),
      vx: Math.random() * 1.4 + 0.9,
      vy: Math.random() * 1.5 + 0.8,
      rotX: Math.random() * Math.PI * 2,
      rotY: Math.random() * Math.PI * 2,
      rotZ: Math.random() * Math.PI * 2,
      rotXSpeed: (Math.random() - 0.5) * 0.035,
      rotYSpeed: (Math.random() - 0.5) * 0.035,
      rotZSpeed: (Math.random() - 0.5) * 0.025,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.03 + 0.015,
      swayAmp: Math.random() * 2.0 + 1.0,
      palette,
      opacity: Math.random() * 0.3 + 0.65,
      isBurst: false
    };
  }

  for (let i = 0; i < maxAmbient; i++) {
    const p = createPetal(false);
    p.y = Math.random() * height;
    petals.push(p);
  }

  window.blowCelebrationFlowers = function (count = 80) {
    for (let i = 0; i < count; i++) {
      const p = createPetal(true, width * (0.25 + Math.random() * 0.5), height * 0.65);
      petals.push(p);
    }
  };

  window.triggerScratchPetalGust = function (count = 2) {
    if (petals.length > maxAmbient + 45) return;
    for (let i = 0; i < count; i++) {
      const p = createPetal(true, width * (0.38 + Math.random() * 0.24), height * 0.58);
      p.vy = -Math.random() * 3.5 - 1.2;
      p.vx = (Math.random() - 0.3) * 3;
      petals.push(p);
    }
  };

  function drawOrganicPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotZ);

    const flipX = Math.cos(p.rotX);
    const flipY = Math.cos(p.rotY);
    ctx.scale(flipX, flipY);
    ctx.globalAlpha = Math.max(0, p.opacity);

    const grad = ctx.createLinearGradient(0, -p.sizeY, 0, p.sizeY);
    grad.addColorStop(0, p.palette.color1);
    grad.addColorStop(1, p.palette.color2);

    ctx.fillStyle = grad;
    ctx.strokeStyle = p.palette.edge;
    ctx.lineWidth = 0.6;

    ctx.beginPath();
    ctx.moveTo(0, -p.sizeY);
    ctx.bezierCurveTo(p.sizeX * 1.35, -p.sizeY * 0.45, p.sizeX * 1.35, p.sizeY * 0.45, 0, p.sizeY);
    ctx.bezierCurveTo(-p.sizeX * 1.35, p.sizeY * 0.45, -p.sizeX * 1.35, -p.sizeY * 0.45, 0, -p.sizeY);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -p.sizeY * 0.65);
    ctx.lineTo(0, p.sizeY * 0.7);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 0.7;
    ctx.stroke();

    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];

      p.sway += p.swaySpeed;
      p.x += p.vx + Math.sin(p.sway) * p.swayAmp;
      p.y += p.vy;

      p.rotX += p.rotXSpeed;
      p.rotY += p.rotYSpeed;
      p.rotZ += p.rotZSpeed;

      if (p.isBurst) {
        p.vy += 0.09;
        p.opacity -= p.decay;
        if (p.opacity <= 0 || p.y > height + 50) {
          petals.splice(i, 1);
          continue;
        }
      } else {
        if (p.y > height + 25) {
          p.y = -25;
          p.x = Math.random() * (width + 120) - 60;
        }
        if (p.x > width + 40) {
          p.x = -35;
        }
      }

      drawOrganicPetal(p);
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   5. 3D COVERFLOW CAROUSEL (OUR GALLERY)
   ========================================================================== */
function init3DCoverflowCarousel(wrapperId, trackId, prevBtnId, nextBtnId, dotsId, cardSelector) {
  const wrapper = document.getElementById(wrapperId);
  const track = document.getElementById(trackId);
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);
  const dotsContainer = document.getElementById(dotsId);

  if (!wrapper || !track) return;

  const cards = Array.from(track.querySelectorAll(cardSelector));
  const total = cards.length;
  if (total === 0) return;

  let activeIndex = 0;
  const playButton = document.getElementById("slideshow");
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  function updateSlideshow() {
    const label = playing ? ["Pause slideshow", "स्लाइडशो रोकें"] : ["Play slideshow", "स्लाइडशो चलाएँ"];
    playButton.textContent = label[isHindi() ? 1 : 0];
    track.classList.toggle("playing", playing);
  }
  playButton.onclick = () => {
    playing = !playing;
    updateSlideshow();
  };
  document.addEventListener("languagechange", updateSlideshow);
  updateSlideshow();
  setInterval(() => {
    const bounds = wrapper.getBoundingClientRect();
    if (playing && !document.hidden && bounds.top < innerHeight && bounds.bottom > 0) nextSlide();
  }, 5500);

  if (dotsContainer) {
    dotsContainer.replaceChildren();
    cards.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `carousel-dot ${idx === activeIndex ? "active" : ""}`;
      dot.setAttribute("aria-label", `Slide ${idx + 1}`);
      dot.addEventListener("click", (e) => {
        e.preventDefault();
        goToSlide(idx);
      });
      dotsContainer.appendChild(dot);
    });
  }

  function updateCards() {
    const isMobile = window.innerWidth <= 768;
    const dots = dotsContainer ? Array.from(dotsContainer.querySelectorAll(".carousel-dot")) : [];

    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeIndex);
    });

    cards.forEach((card, idx) => {
      let diff = (idx - activeIndex + total) % total;
      if (diff > total / 2) diff -= total;

      card.classList.toggle("current", diff === 0);
      if (diff === 0) {
        card.style.transform = "translate3d(0, 0, 70px) scale(1) rotateY(0deg)";
        card.style.opacity = "1";
        card.style.zIndex = "10";
        card.style.pointerEvents = "auto";
        card.style.border = "2px solid var(--gold)";
        card.style.boxShadow =
          "0 25px 60px rgba(0, 0, 0, 0.45), 0 0 25px rgba(212, 160, 60, 0.35)";
      } else if (diff === -1) {
        const x = isMobile ? -105 : -210;
        card.style.transform = `translate3d(${x}px, 0, -20px) scale(0.85) rotateY(15deg)`;
        card.style.opacity = "0.78";
        card.style.zIndex = "5";
        card.style.pointerEvents = "auto";
        card.style.border = "1px solid rgba(212, 160, 60, 0.3)";
        card.style.boxShadow = "0 15px 35px rgba(0, 0, 0, 0.32)";
      } else if (diff === 1) {
        const x = isMobile ? 105 : 210;
        card.style.transform = `translate3d(${x}px, 0, -20px) scale(0.85) rotateY(-15deg)`;
        card.style.opacity = "0.78";
        card.style.zIndex = "5";
        card.style.pointerEvents = "auto";
        card.style.border = "1px solid rgba(212, 160, 60, 0.3)";
        card.style.boxShadow = "0 15px 35px rgba(0, 0, 0, 0.32)";
      } else if (diff === -2) {
        const x = isMobile ? -165 : -360;
        card.style.transform = `translate3d(${x}px, 0, -80px) scale(0.72) rotateY(25deg)`;
        card.style.opacity = isMobile ? "0.2" : "0.45";
        card.style.zIndex = "2";
        card.style.pointerEvents = "auto";
        card.style.border = "none";
        card.style.boxShadow = "0 10px 25px rgba(0, 0, 0, 0.28)";
      } else if (diff === 2) {
        const x = isMobile ? 165 : 360;
        card.style.transform = `translate3d(${x}px, 0, -80px) scale(0.72) rotateY(-25deg)`;
        card.style.opacity = isMobile ? "0.2" : "0.45";
        card.style.zIndex = "2";
        card.style.pointerEvents = "auto";
        card.style.border = "none";
        card.style.boxShadow = "0 10px 25px rgba(0, 0, 0, 0.28)";
      } else {
        card.style.transform = "translate3d(0, 0, -150px) scale(0.5)";
        card.style.opacity = "0";
        card.style.zIndex = "0";
        card.style.pointerEvents = "none";
      }
    });
  }

  function goToSlide(index) {
    activeIndex = (index + total) % total;
    updateCards();
  }

  function nextSlide() {
    goToSlide(activeIndex + 1);
  }

  function prevSlide() {
    goToSlide(activeIndex - 1);
  }

  cards.forEach((card, idx) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      let diff = (idx - activeIndex + total) % total;
      if (diff > total / 2) diff -= total;
      if (diff !== 0) {
        goToSlide(idx);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", (e) => {
      e.preventDefault();
      prevSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", (e) => {
      e.preventDefault();
      nextSlide();
    });
  }

  wrapper.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevSlide();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      nextSlide();
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;

  wrapper.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  wrapper.addEventListener(
    "touchend",
    (e) => {
      const diffX = touchStartX - e.changedTouches[0].clientX;
      const diffY = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) nextSlide();
        else prevSlide();
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", updateCards, { passive: true });
  updateCards();
}

function initCapturedMomentsCarousel() {
  init3DCoverflowCarousel(
    "gallery-carousel-wrapper",
    "gallery-cards-track",
    "gallery-btn-prev",
    "gallery-btn-next",
    "gallery-dots-row",
    ".gallery-card"
  );
}

/* ==========================================================================
   6. OPTIONAL FUNCTION CARD VIDEOS (INTERSECTION OBSERVER)
   ========================================================================== */
function initFunctionVideos() {
  const videoCards = document.querySelectorAll(".function-card-item");

  videoCards.forEach((card) => {
    const video = card.querySelector("video");
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(card);
  });
}

/* ==========================================================================
   7. RSVP FORM CONTROLLER
   ========================================================================== */
function initRSVPForm(cfg) {
  const form = document.getElementById("wedding-rsvp-form");
  const number = cfg.rsvp?.whatsappNumber?.replace(/[^0-9]/g, "");
  if (!form || !number) return;

  const nameInput = form.elements.namedItem("name");
  const submitButton = form.querySelector('button[type="submit"]');
  nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.setCustomValidity(form.lang === "en" ? "Enter your name." : "कृपया अपना नाम लिखें।");
      nameInput.reportValidity();
      return;
    }

    const details = new FormData(form);
    const travelNumber = details.get("travelNumber").trim();
    const couple = `${cfg.groom?.firstName || "Jenny"} & ${cfg.bride?.firstName || "Priyansh"}`;
    const message = [
      `*${couple} की शादी का RSVP*`,
      "",
      `नाम: ${name}`,
      `आने की तारीख: ${details.get("arrivalDate")}`,
      `पहुँचने का समय: ${details.get("arrivalTime")} IST`,
      `मेहमानों की संख्या: ${details.get("guests")}`,
      `यात्रा का माध्यम: ${details.get("travelMode")}`
    ];
    if (travelNumber) message.push(`ट्रेन / बस नंबर: ${travelNumber}`);

    if (location.protocol !== "file:") {
      submitButton.disabled = true;
      try {
        const entry = Object.fromEntries(details);
        entry.guests = Number(entry.guests);
        const response = await fetch("/api/rsvp", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry), signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) throw Error();
      } catch {
        if (!confirm(isHindi() ? "जानकारी सेव नहीं हो सकी। WhatsApp से भेजें?" : "Could not save your RSVP. Continue via WhatsApp?")) return;
      } finally {
        submitButton.disabled = false;
      }
    }
    window.location.assign(`https://wa.me/${number}?text=${encodeURIComponent(message.join("\n"))}`);
  });
  submitButton.disabled = false;
}

/* ==========================================================================
   8. GSAP SCROLLTRIGGER REVEALS
   ========================================================================== */
function initGSAPScrollAnimations() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  gsap.utils.toArray(".timeline-event-row").forEach((row) => {
    const isLeft = row.classList.contains("row-left");
    gsap.from(row, {
      scrollTrigger: {
        trigger: row,
        start: "top 86%",
        toggleActions: "play none none none"
      },
      x: isLeft ? -40 : 40,
      opacity: 0,
      duration: 0.75,
      ease: "power3.out"
    });
  });

  gsap.utils.toArray(".section-head").forEach((head) => {
    gsap.from(head, {
      scrollTrigger: {
        trigger: head,
        start: "top 88%",
        toggleActions: "play none none none"
      },
      y: 28,
      opacity: 0,
      duration: 0.75,
      ease: "power2.out"
    });
  });

  gsap.utils.toArray(".function-card-item").forEach((card, idx) => {
    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: "top 88%",
        toggleActions: "play none none none"
      },
      y: 28,
      opacity: 0,
      duration: 0.7,
      delay: (idx % 4) * 0.08,
      ease: "power2.out"
    });
  });
}
