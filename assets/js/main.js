document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.WEDDING_CONFIG || {};
  const audio = initMusicPlayer(cfg);
  initFallingPetals();
  renderCelebrations(cfg);
  initScratchCard();
  initCountdown(cfg);
  initBlessingShower();
  initEventModal(cfg);
  initRsvpForm(cfg);
  initCalendarAndShare(cfg, audio);
});

function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

function downloadIcs(title, startIso, endIso, location, description) {
  const fmt = (d) =>
    new Date(d)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JennyPriyansh//WeddingInvite//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@jennypriyansh`,
    `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${fmt(startIso)}`,
    `DTEND:${fmt(endIso)}`,
    `SUMMARY:${title}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Jenny-Priyansh-Wedding.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function initMusicPlayer(cfg) {
  const audioEl = document.getElementById("bgMusic");
  const btn = document.getElementById("musicToggle");
  let synthCtx = null;
  let synthTimer = null;
  let isPlaying = false;

  if (audioEl) {
    audioEl.volume = cfg.audio?.volume ?? 0.55;
    audioEl.addEventListener("loadedmetadata", () => {
      if (audioEl.currentTime < (cfg.audio?.startTime ?? 6)) {
        audioEl.currentTime = cfg.audio?.startTime ?? 6;
      }
    });
  }

  function startSynthFallback() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      synthCtx = synthCtx || new Ctx();
      if (synthCtx.state === "suspended") synthCtx.resume();
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      let idx = 0;
      const playTone = () => {
        if (!isPlaying || !synthCtx) return;
        const osc = synthCtx.createOscillator();
        const gain = synthCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[idx % notes.length];
        gain.gain.setValueAtTime(0.001, synthCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, synthCtx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, synthCtx.currentTime + 1.1);
        osc.connect(gain);
        gain.connect(synthCtx.destination);
        osc.start();
        osc.stop(synthCtx.currentTime + 1.15);
        idx += 1;
      };
      playTone();
      synthTimer = setInterval(playTone, 1200);
    } catch (_) {
      // Audio playback blocked without user gesture
    }
  }

  function stopSynth() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  async function toggle() {
    if (isPlaying) {
      isPlaying = false;
      if (audioEl) audioEl.pause();
      stopSynth();
      document.body.classList.remove("playing");
      btn?.setAttribute("aria-pressed", "false");
      return;
    }
    isPlaying = true;
    document.body.classList.add("playing");
    btn?.setAttribute("aria-pressed", "true");
    if (audioEl) {
      try {
        if (audioEl.currentTime < 1) {
          audioEl.currentTime = cfg.audio?.startTime ?? 6;
        }
        await audioEl.play();
      } catch (_) {
        startSynthFallback();
      }
    } else {
      startSynthFallback();
    }
  }

  btn?.addEventListener("click", toggle);
  return { toggle };
}

function initFallingPetals() {
  const canvas = document.getElementById("petalsCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const petals = [];
  const count = 22;
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < count; i++) {
    petals.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: 6 + Math.random() * 8,
      vy: 0.55 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.025,
      tint: i % 3 === 0 ? "rgba(246, 186, 192, 0.72)" : "rgba(255, 224, 226, 0.75)"
    });
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.015) * 0.35;
      p.rot += p.vrot;
      if (p.y > canvas.height + 20) {
        p.y = -18;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initScratchCard() {
  const box = document.getElementById("scratchBox");
  const canvas = document.getElementById("scratchCanvas");
  const revealBtn = document.getElementById("revealDateBtn");
  if (!box || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let drawing = false;
  let strokes = 0;

  function paintFoil() {
    const rect = box.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(150, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#E9C77B");
    grad.addColorStop(0.5, "#C59843");
    grad.addColorStop(1, "#F4DA9B");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(120, 80, 20, 0.28)";
    for (let x = 18; x < w; x += 26) {
      for (let y = 18; y < h; y += 26) {
        ctx.beginPath();
        ctx.arc(x, y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  paintFoil();

  function revealAll() {
    box.classList.add("revealed");
  }

  function scratchAt(clientX, clientY) {
    if (box.classList.contains("revealed")) return;
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * canvas.width;
    const y = ((clientY - r.top) / r.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    strokes += 1;
    if (strokes % 6 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 16;
      const samples = Math.floor(data.length / (4 * step));
      for (let i = 3; i < data.length; i += 4 * step) {
        if (data[i] < 128) cleared += 1;
      }
      if (samples > 0 && cleared / samples >= 0.42) {
        revealAll();
      }
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    drawing = true;
    canvas.setPointerCapture?.(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drawing) scratchAt(e.clientX, e.clientY);
  });
  window.addEventListener("pointerup", () => {
    drawing = false;
  });

  revealBtn?.addEventListener("click", revealAll);
}

function initCountdown(cfg) {
  const target = new Date(cfg.dates?.targetIso || "2027-02-15T11:00:00+05:30").getTime();
  const dEl = document.getElementById("cdDays");
  const hEl = document.getElementById("cdHours");
  const mEl = document.getElementById("cdMins");
  const sEl = document.getElementById("cdSecs");
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const update = () => {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    if (dEl) dEl.textContent = pad(days);
    if (hEl) hEl.textContent = pad(hours);
    if (mEl) mEl.textContent = pad(mins);
    if (sEl) sEl.textContent = pad(secs);
  };
  update();
  setInterval(update, 1000);
}

function initBlessingShower() {
  const btn = document.getElementById("showerBtn");
  const layer = document.getElementById("blessingFxLayer");
  const countEl = document.getElementById("blessingCount");
  const storageKey = "temple_arch_blessings_count";
  let count = parseInt(localStorage.getItem(storageKey) || "108", 10);
  if (countEl) countEl.textContent = String(count);

  const tokens = ["🌾", "🌼", "🌸", "✨", "🪷"];

  btn?.addEventListener("click", () => {
    count += 1;
    localStorage.setItem(storageKey, String(count));
    if (countEl) countEl.textContent = String(count);
    if (layer) {
      for (let i = 0; i < 18; i++) {
        const span = document.createElement("span");
        span.className = "akshintalu-particle";
        span.textContent = tokens[i % tokens.length];
        span.style.left = `${4 + Math.random() * 90}%`;
        span.style.animationDelay = `${Math.random() * 0.35}s`;
        layer.appendChild(span);
        setTimeout(() => span.remove(), 2500);
      }
    }
    showToast("Sacred akshintalu blessings offered for Jenny & Priyansh");
  });
}

function renderCelebrations(cfg) {
  const container = document.getElementById("celebrationsList");
  const rsvpContainer = document.getElementById("rsvpEventsCheck");
  const list = cfg.celebrations || [];
  let lastDay = "";

  if (container) {
    container.replaceChildren();
    list.forEach((evt) => {
      if (evt.dayLabel !== lastDay) {
        const dayEl = document.createElement("div");
        dayEl.className = "day-heading";
        dayEl.textContent = evt.dayLabel;
        container.appendChild(dayEl);
        lastDay = evt.dayLabel;
      }
      const card = document.createElement("article");
      card.className = "event-card";

      const img = document.createElement("img");
      img.className = "event-thumb";
      img.src = evt.image;
      img.alt = `${evt.title} celebration`;

      const meta = document.createElement("div");
      meta.className = "event-meta";

      const h3 = document.createElement("h3");
      h3.textContent = evt.title;

      const sub = document.createElement("p");
      sub.className = "event-subtitle";
      sub.textContent = evt.subtitle;

      const time = document.createElement("p");
      time.className = "event-time";
      time.textContent = evt.time;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "event-view-btn";
      btn.dataset.eventId = evt.id;
      btn.textContent = "Tap to view →";

      meta.append(h3, sub, time, btn);
      card.append(img, meta);
      container.appendChild(card);
    });
  }

  if (rsvpContainer) {
    rsvpContainer.replaceChildren();
    list.forEach((evt) => {
      const label = document.createElement("label");
      label.className = "event-check-item";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.name = "rsvpEvents";
      cb.value = evt.title;
      cb.checked = true;
      const span = document.createElement("span");
      span.textContent = `${evt.title} (${evt.dayLabel.split("·")[0].trim()})`;
      label.append(cb, span);
      rsvpContainer.appendChild(label);
    });
  }
}

function initEventModal(cfg) {
  const modal = document.getElementById("eventModal");
  const closeBtn = document.getElementById("modalClose");
  const calBtn = document.getElementById("modalCalBtn");
  let activeEvent = null;

  document.getElementById("celebrationsList")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".event-view-btn");
    if (!btn) return;
    const evt = (cfg.celebrations || []).find((x) => x.id === btn.dataset.eventId);
    if (!evt) return;
    activeEvent = evt;
    document.getElementById("modalDay").textContent = evt.dayLabel;
    document.getElementById("modalTitle").textContent = evt.title;
    document.getElementById("modalTime").textContent = evt.time;
    document.getElementById("modalDesc").textContent = evt.description;
    document.getElementById("modalVenue").textContent = evt.venueSpace;
    document.getElementById("modalAttire").textContent = evt.attire;
    modal?.classList.add("open");
  });

  closeBtn?.addEventListener("click", () => modal?.classList.remove("open"));
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
  calBtn?.addEventListener("click", () => {
    if (!activeEvent) return;
    downloadIcs(
      `Jenny & Priyansh — ${activeEvent.title}`,
      "2027-02-15T10:30:00+05:30",
      "2027-02-16T22:00:00+05:30",
      `${activeEvent.venueSpace}, ${cfg.venue?.fullAddress || "Arawali Ananta, Sadadi"}`,
      activeEvent.description
    );
    showToast("Calendar invite downloaded");
  });
}

function fireConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = Array.from({ length: 65 }, (_, i) => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 180,
    y: canvas.height * 0.55,
    vx: (Math.random() - 0.5) * 8,
    vy: -6 - Math.random() * 7,
    color: ["#E5C67E", "#F6C8C7", "#C59B4F", "#0B1528"][i % 4],
    size: 5 + Math.random() * 5
  }));
  let frame = 0;
  function step() {
    frame += 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
    }
    if (frame < 75) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(step);
}

function initRsvpForm(cfg) {
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("rsvpStatus");
  const countEl = document.getElementById("guestCountVal");
  let guests = 2;
  let attending = "yes";

  document.querySelectorAll(".attend-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".attend-btn").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      attending = b.dataset.attend || "yes";
    });
  });

  document.getElementById("guestMinus")?.addEventListener("click", () => {
    guests = Math.max(1, guests - 1);
    if (countEl) countEl.textContent = String(guests);
  });
  document.getElementById("guestPlus")?.addEventListener("click", () => {
    guests = Math.min(12, guests + 1);
    if (countEl) countEl.textContent = String(guests);
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvpName")?.value.trim();
    const phone = document.getElementById("rsvpPhone")?.value.trim();
    const note = document.getElementById("rsvpNote")?.value.trim();
    if (!name) {
      showToast("Please enter your name");
      return;
    }
    const chosen = Array.from(document.querySelectorAll('input[name="rsvpEvents"]:checked')).map(
      (i) => i.value
    );
    const payload = { name, phone, attending, guests, chosen, note, savedAt: new Date().toISOString() };
    localStorage.setItem("temple_arch_rsvp", JSON.stringify(payload));

    const summary = `Jai Shri Ganesh! RSVP for Jenny & Priyansh (15–16 Feb 2027, Arawali Ananta):\nName: ${name}\nAttendance: ${
      attending === "yes" ? "Joyfully Accept" : "Regretfully Decline"
    }\nGuests: ${guests}\nEvents: ${chosen.join(", ") || "All"}\nNote: ${note || "Warmest wishes!"}`;
    const waUrl = `https://wa.me/${cfg.whatsappPhone || "919800011111"}?text=${encodeURIComponent(summary)}`;

    if (statusEl) {
      statusEl.replaceChildren();
      const p = document.createElement("p");
      p.textContent = `Thank you, ${name}! Your RSVP (${attending === "yes" ? `${guests} guest(s)` : "warm wishes"}) is saved.`;
      const a = document.createElement("a");
      a.className = "wa-rsvp-link";
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Send via WhatsApp →";
      statusEl.append(p, a);
      statusEl.classList.add("show");
    }
    if (attending === "yes") fireConfetti();
    showToast("RSVP saved with gratitude!");
  });
}

function initCalendarAndShare(cfg) {
  document.getElementById("addCalBtn")?.addEventListener("click", () => {
    downloadIcs(
      "Jenny & Priyansh — Royal Wedding",
      "2027-02-15T10:30:00+05:30",
      "2027-02-17T12:00:00+05:30",
      cfg.venue?.fullAddress || "Arawali Ananta Elite, Sadri (Sadadi), Rajasthan",
      "Wedding celebrations of Jenny & Priyansh on 15 & 16 February 2027."
    );
    showToast("Wedding calendar (.ics) saved");
  });

  document.getElementById("shareInviteBtn")?.addEventListener("click", async () => {
    const shareData = {
      title: "Jenny & Priyansh — Wedding Invitation",
      text: "Join us on 15 & 16 February 2027 at Arawali Ananta, Sadadi for Jenny & Priyansh's wedding!",
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Invitation link copied!");
      }
    } catch (_) {
      showToast("Ready to share Jenny & Priyansh's invitation");
    }
  });
}
