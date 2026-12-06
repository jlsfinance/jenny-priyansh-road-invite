document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.WEDDING_CONFIG || {};
  const audio = initAudioController(cfg);
  initIntroGate(audio);
  renderItinerary(cfg);
  renderGalleryAndLightbox(cfg);
  initScratchCard();
  initCountdown(cfg);
  initRsvp(cfg);
  initCalendarAndShare(cfg);
});

function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2500);
}

function downloadCalendarIcs(cfg) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JennyPriyansh//EmeraldBotanical//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@jennypriyansh-emerald`,
    "DTSTART:20270215T050000Z",
    "DTEND:20270217T063000Z",
    "SUMMARY:Jenny & Priyansh — Wedding Celebrations",
    `LOCATION:${cfg.venue?.fullAddress || "Arawali Ananta Elite, Sadri (Sadadi), Rajasthan"}`,
    "DESCRIPTION:Join Jenny & Priyansh on 15 & 16 February 2027 at Arawali Ananta, Sadadi.",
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

function initAudioController(cfg) {
  const audioEl = document.getElementById("bgMusic");
  const btn = document.getElementById("musicToggle");
  const labelEl = document.getElementById("musicLabel");
  let synthCtx = null;
  let synthTimer = null;
  let playing = false;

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
      const notes = [261.63, 329.63, 392.0, 523.25];
      let idx = 0;
      const playTone = () => {
        if (!playing || !synthCtx) return;
        const osc = synthCtx.createOscillator();
        const gain = synthCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[idx % notes.length];
        gain.gain.setValueAtTime(0.001, synthCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.03, synthCtx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, synthCtx.currentTime + 1.1);
        osc.connect(gain);
        gain.connect(synthCtx.destination);
        osc.start();
        osc.stop(synthCtx.currentTime + 1.15);
        idx += 1;
      };
      playTone();
      synthTimer = setInterval(playTone, 1300);
    } catch (_) {}
  }

  async function play() {
    if (playing) return;
    playing = true;
    document.body.classList.add("playing");
    btn?.setAttribute("aria-pressed", "true");
    if (labelEl) labelEl.textContent = "Sound on";
    if (audioEl) {
      try {
        if (audioEl.currentTime < 1) audioEl.currentTime = cfg.audio?.startTime ?? 6;
        await audioEl.play();
      } catch (_) {
        startSynthFallback();
      }
    } else {
      startSynthFallback();
    }
  }

  function pause() {
    playing = false;
    if (audioEl) audioEl.pause();
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
    document.body.classList.remove("playing");
    btn?.setAttribute("aria-pressed", "false");
    if (labelEl) labelEl.textContent = "Sound off";
  }

  btn?.addEventListener("click", () => (playing ? pause() : play()));
  return { play, pause };
}

function initIntroGate(audio) {
  const gate = document.getElementById("introGate");
  const openBtn = document.getElementById("openSeal");
  const skipBtn = document.getElementById("skipIntro");

  function unlock(withMusic) {
    gate?.classList.add("opened");
    document.body.classList.remove("locked");
    if (withMusic) audio.play();
  }

  if (new URLSearchParams(window.location.search).get("open") === "1") {
    unlock(false);
  }

  openBtn?.addEventListener("click", () => unlock(true));
  skipBtn?.addEventListener("click", () => unlock(true));
}

function initScratchCard() {
  const box = document.getElementById("scratchBox");
  const canvas = document.getElementById("scratchCanvas");
  const pctEl = document.getElementById("scratchPercent");
  const barEl = document.getElementById("scratchBar");
  const revealBtn = document.getElementById("revealDateBtn");
  if (!box || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let drawing = false;
  let moves = 0;

  function drawPolkaFoil() {
    const r = box.getBoundingClientRect();
    const w = Math.max(300, Math.round(r.width));
    const h = Math.max(210, Math.round(r.height));
    canvas.width = w;
    canvas.height = h;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#D3B678");
    grad.addColorStop(0.5, "#B08D4F");
    grad.addColorStop(1, "#DEC68C");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 250, 235, 0.36)";
    for (let x = 16; x < w; x += 22) {
      for (let y = 16; y < h; y += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawPolkaFoil();

  function revealComplete() {
    box.classList.add("revealed");
    if (pctEl) pctEl.textContent = "100% uncovered";
    if (barEl) barEl.style.width = "100%";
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

    moves += 1;
    if (moves % 4 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 16;
      const total = Math.floor(data.length / (4 * step));
      for (let i = 3; i < data.length; i += 4 * step) {
        if (data[i] < 128) cleared += 1;
      }
      const pct = total > 0 ? Math.min(100, Math.round((cleared / total) * 100)) : 0;
      if (pctEl) pctEl.textContent = `${pct}% uncovered`;
      if (barEl) barEl.style.width = `${pct}%`;
      if (pct >= 45) revealComplete();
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

  revealBtn?.addEventListener("click", revealComplete);
}

function initCountdown(cfg) {
  const target = new Date(cfg.dates?.targetIso || "2027-02-15T11:00:00+05:30").getTime();
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    document.getElementById("cdDays").textContent = pad(Math.floor(diff / 86400000));
    document.getElementById("cdHours").textContent = pad(Math.floor((diff % 86400000) / 3600000));
    document.getElementById("cdMins").textContent = pad(Math.floor((diff % 3600000) / 60000));
    document.getElementById("cdSecs").textContent = pad(Math.floor((diff % 60000) / 1000));
  };
  tick();
  setInterval(tick, 1000);
}

function renderItinerary(cfg) {
  const container = document.getElementById("itineraryList");
  const rsvpBox = document.getElementById("rsvpEvents");
  const list = cfg.itinerary || [];

  if (container) {
    container.replaceChildren();
    list.forEach((item) => {
      const card = document.createElement("article");
      card.className = "itinerary-card";

      const head = document.createElement("div");
      head.className = "itinerary-head";

      const pill = document.createElement("span");
      pill.className = "date-pill";
      pill.textContent = item.datePill;

      const h3 = document.createElement("h3");
      h3.textContent = item.title;

      const time = document.createElement("p");
      time.className = "itinerary-time";
      time.textContent = item.time;

      const vLbl = document.createElement("p");
      vLbl.className = "itinerary-venue-label";
      vLbl.textContent = "VENUE";

      const vName = document.createElement("p");
      vName.className = "itinerary-venue";
      vName.textContent = item.venue;

      const dir = document.createElement("a");
      dir.className = "itinerary-dir";
      dir.target = "_blank";
      dir.rel = "noopener noreferrer";
      dir.href = cfg.venue?.mapsUrl || "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan";
      dir.textContent = "Get directions ↗";

      head.append(pill, h3, time, vLbl, vName, dir);

      const img = document.createElement("img");
      img.className = "itinerary-photo";
      img.src = item.image;
      img.alt = item.title;

      card.append(head, img);
      container.appendChild(card);
    });
  }

  if (rsvpBox) {
    rsvpBox.replaceChildren();
    list.forEach((item) => {
      const lbl = document.createElement("label");
      lbl.className = "check-item";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.name = "rsvpEvents";
      cb.value = item.title;
      cb.checked = true;
      const span = document.createElement("span");
      span.textContent = item.title;
      lbl.append(cb, span);
      rsvpBox.appendChild(lbl);
    });
  }
}

function renderGalleryAndLightbox(cfg) {
  const grid = document.getElementById("galleryGrid");
  const items = cfg.gallery || [];
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCaption");
  let currentIndex = 0;

  function showSlide(idx) {
    if (!items.length) return;
    currentIndex = (idx + items.length) % items.length;
    if (lbImg) {
      lbImg.src = items[currentIndex].image;
      lbImg.alt = items[currentIndex].caption;
    }
    if (lbCap) {
      lbCap.textContent = `${items[currentIndex].index} — ${items[currentIndex].caption}`;
    }
  }

  if (grid) {
    grid.replaceChildren();
    items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-tile";

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.caption;

      const cap = document.createElement("span");
      cap.className = "gallery-caption";
      const s1 = document.createElement("span");
      s1.textContent = item.caption;
      const s2 = document.createElement("strong");
      s2.textContent = item.index;
      cap.append(s1, s2);

      btn.append(img, cap);
      btn.addEventListener("click", () => {
        showSlide(idx);
        lb?.classList.add("open");
      });
      grid.appendChild(btn);
    });
  }

  document.getElementById("lbClose")?.addEventListener("click", () => lb?.classList.remove("open"));
  document.getElementById("lbPrev")?.addEventListener("click", () => showSlide(currentIndex - 1));
  document.getElementById("lbNext")?.addEventListener("click", () => showSlide(currentIndex + 1));
  lb?.addEventListener("click", (e) => {
    if (e.target === lb) lb.classList.remove("open");
  });
}

function initRsvp(cfg) {
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("rsvpStatus");
  let attending = "yes";

  document.querySelectorAll(".choice-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".choice-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      attending = b.dataset.attend || "yes";
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvpName")?.value.trim();
    const phone = document.getElementById("rsvpPhone")?.value.trim();
    const guests = document.getElementById("rsvpGuests")?.value || "02";
    const note = document.getElementById("rsvpNote")?.value.trim();
    if (!name) {
      showToast("Please enter your name");
      return;
    }
    const chosen = Array.from(document.querySelectorAll('input[name="rsvpEvents"]:checked')).map(
      (i) => i.value
    );
    localStorage.setItem(
      "emerald_bengali_rsvp",
      JSON.stringify({ name, phone, guests, attending, chosen, note })
    );
    const text = `Namaste! RSVP for Jenny & Priyansh (15–16 Feb 2027, Arawali Ananta):\nName: ${name}\nStatus: ${
      attending === "yes" ? "Joyfully accept" : "With you in spirit"
    }\nGuests: ${guests}\nEvents: ${chosen.join(", ") || "All"}\nNote: ${note || "Warm wishes"}`;
    const waUrl = `https://wa.me/${cfg.whatsappPhone || "919800011111"}?text=${encodeURIComponent(text)}`;

    if (statusEl) {
      statusEl.replaceChildren();
      const p = document.createElement("p");
      p.textContent = `Thank you, ${name}. Your RSVP (${guests} guest(s)) has been saved.`;
      const a = document.createElement("a");
      a.className = "wa-link";
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Send on WhatsApp ↗";
      statusEl.append(p, a);
      statusEl.classList.add("show");
    }
    showToast("RSVP prepared and saved");
  });
}

function initCalendarAndShare(cfg) {
  document.getElementById("calendarBtn")?.addEventListener("click", () => {
    downloadCalendarIcs(cfg);
    showToast("Wedding calendar downloaded");
  });
  document.getElementById("footerSaveAllBtn")?.addEventListener("click", () => {
    downloadCalendarIcs(cfg);
    showToast("All wedding dates saved");
  });
  document.getElementById("shareInviteBtn")?.addEventListener("click", async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Jenny & Priyansh — Wedding Invitation",
          text: "15 & 16 February 2027 · Arawali Ananta, Sadadi",
          url: window.location.href
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Invitation link copied");
      }
    } catch (_) {
      showToast("Ready to share invitation");
    }
  });
}
