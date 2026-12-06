document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.WEDDING_CONFIG || {};
  const audio = initMusicPlayer(cfg);
  initFluteCover(audio);
  initPetals();
  initLotusScratch();
  initCountdown(cfg);
  renderEventsAndGallery(cfg);
  initRsvp(cfg);
  initCalAndShare(cfg);
});

function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2500);
}

function initMusicPlayer(cfg) {
  const audioEl = document.getElementById("bgMusic");
  const btn = document.getElementById("musicToggle");
  let playing = false;
  let synthCtx = null;
  let synthTimer = null;

  if (audioEl) {
    audioEl.volume = cfg.audio?.volume ?? 0.55;
    audioEl.addEventListener("loadedmetadata", () => {
      if (audioEl.currentTime < (cfg.audio?.startTime ?? 6)) {
        audioEl.currentTime = cfg.audio?.startTime ?? 6;
      }
    });
  }

  function startSynth() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      synthCtx = synthCtx || new Ctx();
      if (synthCtx.state === "suspended") synthCtx.resume();
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0];
      let i = 0;
      const pulse = () => {
        if (!playing || !synthCtx) return;
        const osc = synthCtx.createOscillator();
        const g = synthCtx.createGain();
        osc.frequency.value = notes[i % notes.length];
        g.gain.setValueAtTime(0.001, synthCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.03, synthCtx.currentTime + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, synthCtx.currentTime + 1.0);
        osc.connect(g);
        g.connect(synthCtx.destination);
        osc.start();
        osc.stop(synthCtx.currentTime + 1.05);
        i += 1;
      };
      pulse();
      synthTimer = setInterval(pulse, 1250);
    } catch (_) {}
  }

  async function play() {
    if (playing) return;
    playing = true;
    document.body.classList.add("playing");
    btn?.setAttribute("aria-pressed", "true");
    if (audioEl) {
      try {
        if (audioEl.currentTime < 1) audioEl.currentTime = cfg.audio?.startTime ?? 6;
        await audioEl.play();
      } catch (_) {
        startSynth();
      }
    } else {
      startSynth();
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
  }

  btn?.addEventListener("click", () => (playing ? pause() : play()));
  return { play, pause };
}

function playBansuriNote(freq) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq || 329.63;
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch (_) {}
}

function initFluteCover(audio) {
  const gate = document.getElementById("fluteGate");
  const skipBtn = document.getElementById("skipFlute");
  const holes = Array.from(document.querySelectorAll(".flute-hole"));
  const buds = Array.from(document.querySelectorAll(".lotus-bud"));
  const bar = document.getElementById("fluteProgress");
  let playedCount = 0;

  function unlock(withMusic) {
    gate?.classList.add("opened");
    document.body.classList.remove("locked");
    if (withMusic) audio.play();
  }

  if (new URLSearchParams(window.location.search).get("open") === "1") {
    unlock(false);
  }

  holes.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      playBansuriNote(parseFloat(btn.dataset.note || "329.63"));
      if (!btn.classList.contains("played")) {
        btn.classList.add("played");
        btn.classList.remove("active-note");
        if (buds[playedCount]) buds[playedCount].classList.add("bloomed");
        playedCount += 1;
        if (holes[idx + 1]) holes[idx + 1].classList.add("active-note");
        if (bar) bar.style.width = `${Math.round((playedCount / holes.length) * 100)}%`;
        if (playedCount >= holes.length) {
          setTimeout(() => unlock(true), 650);
        }
      }
    });
  });

  skipBtn?.addEventListener("click", () => unlock(true));
}

function initPetals() {
  const canvas = document.getElementById("petalsCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  const petals = Array.from({ length: 16 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 5 + Math.random() * 5,
    vy: 0.45 + Math.random() * 0.65,
    vx: (Math.random() - 0.5) * 0.4,
    rot: Math.random() * Math.PI * 2
  }));

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(244, 196, 194, 0.72)";
    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.014) * 0.25;
      p.rot += 0.02;
      if (p.y > canvas.height + 16) {
        p.y = -14;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function initLotusScratch() {
  const box = document.getElementById("scratchBox");
  const canvas = document.getElementById("scratchCanvas");
  const btn = document.getElementById("revealDateBtn");
  if (!box || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let drawing = false;
  let moves = 0;

  function paint() {
    const r = box.getBoundingClientRect();
    const w = Math.max(300, Math.round(r.width));
    const h = Math.max(150, Math.round(r.height));
    canvas.width = w;
    canvas.height = h;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#E7C57D");
    grad.addColorStop(0.5, "#C79C46");
    grad.addColorStop(1, "#EDD49C");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  paint();

  function reveal() {
    box.classList.add("revealed");
  }

  function scratch(clientX, clientY) {
    if (box.classList.contains("revealed")) return;
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * canvas.width;
    const y = ((clientY - r.top) / r.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
    moves += 1;
    if (moves % 5 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 16;
      const samples = Math.floor(data.length / (4 * step));
      for (let i = 3; i < data.length; i += 4 * step) {
        if (data[i] < 128) cleared += 1;
      }
      if (samples > 0 && cleared / samples >= 0.42) reveal();
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    drawing = true;
    canvas.setPointerCapture?.(e.pointerId);
    scratch(e.clientX, e.clientY);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drawing) scratch(e.clientX, e.clientY);
  });
  window.addEventListener("pointerup", () => {
    drawing = false;
  });
  btn?.addEventListener("click", reveal);
}

function initCountdown(cfg) {
  const target = new Date(cfg.dates?.targetIso || "2027-02-15T11:00:00+05:30").getTime();
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  const update = () => {
    const diff = Math.max(0, target - Date.now());
    document.getElementById("cdDays").textContent = pad(Math.floor(diff / 86400000));
    document.getElementById("cdHours").textContent = pad(Math.floor((diff % 86400000) / 3600000));
    document.getElementById("cdMins").textContent = pad(Math.floor((diff % 3600000) / 60000));
    document.getElementById("cdSecs").textContent = pad(Math.floor((diff % 60000) / 1000));
  };
  update();
  setInterval(update, 1000);
}

function renderEventsAndGallery(cfg) {
  const evList = document.getElementById("eventsList");
  const checks = document.getElementById("rsvpChecks");
  const galGrid = document.getElementById("galleryGrid");
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCaption");

  if (evList) {
    evList.replaceChildren();
    (cfg.events || []).forEach((evt) => {
      const card = document.createElement("article");
      card.className = "ev-card";
      const img = document.createElement("img");
      img.src = evt.image;
      img.alt = evt.title;
      const body = document.createElement("div");
      const day = document.createElement("p");
      day.className = "ev-day";
      day.textContent = evt.day;
      const h3 = document.createElement("h3");
      h3.textContent = evt.title;
      const time = document.createElement("p");
      time.className = "ev-meta";
      time.textContent = evt.time;
      body.append(day, h3, time);
      card.append(img, body);
      evList.appendChild(card);
    });
  }

  if (checks) {
    checks.replaceChildren();
    (cfg.events || []).forEach((evt) => {
      const lbl = document.createElement("label");
      lbl.className = "v-chk";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.name = "rsvpEvents";
      cb.value = evt.title;
      cb.checked = true;
      const span = document.createElement("span");
      span.textContent = evt.title;
      lbl.append(cb, span);
      checks.appendChild(lbl);
    });
  }

  if (galGrid) {
    galGrid.replaceChildren();
    (cfg.gallery || []).forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gal-tile";
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.caption;
      btn.appendChild(img);
      btn.addEventListener("click", () => {
        if (lbImg) lbImg.src = item.image;
        if (lbCap) lbCap.textContent = item.caption;
        lb?.classList.add("open");
      });
      galGrid.appendChild(btn);
    });
  }

  document.getElementById("lbClose")?.addEventListener("click", () => lb?.classList.remove("open"));
  lb?.addEventListener("click", (e) => {
    if (e.target === lb) lb.classList.remove("open");
  });
}

function initRsvp(cfg) {
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("rsvpStatus");
  let attend = "yes";

  document.querySelectorAll(".v-attend").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".v-attend").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      attend = b.dataset.attend || "yes";
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvpName")?.value.trim();
    const guests = document.getElementById("rsvpGuests")?.value || "2";
    const phone = document.getElementById("rsvpPhone")?.value.trim();
    if (!name) {
      showToast("Please enter your name");
      return;
    }
    const chosen = Array.from(document.querySelectorAll('input[name="rsvpEvents"]:checked')).map(
      (i) => i.value
    );
    localStorage.setItem("vrindavan_flute_rsvp", JSON.stringify({ name, guests, phone, attend, chosen }));

    const msg = `Radhe Radhe! RSVP for Jenny & Priyansh (15–16 Feb 2027, Arawali Ananta):\nName: ${name}\nResponse: ${
      attend === "yes" ? "Joyfully Accept" : "With You in Spirit"
    }\nGuests: ${guests}\nEvents: ${chosen.join(", ") || "All"}`;
    const waUrl = `https://wa.me/${cfg.whatsappPhone || "919800011111"}?text=${encodeURIComponent(msg)}`;

    if (statusEl) {
      statusEl.replaceChildren();
      const p = document.createElement("p");
      p.textContent = `Thank you, ${name}! Your RSVP (${guests} guest(s)) is saved.`;
      const a = document.createElement("a");
      a.className = "wa-cta";
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Send via WhatsApp →";
      statusEl.append(p, a);
      statusEl.classList.add("show");
    }
    showToast("RSVP saved with blessings!");
  });
}

function initCalAndShare(cfg) {
  document.getElementById("addCalBtn")?.addEventListener("click", () => {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//JennyPriyansh//VrindavanFlute//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@jennypriyansh-vrindavan`,
      "DTSTART:20270215T050000Z",
      "DTEND:20270217T063000Z",
      "SUMMARY:Jenny & Priyansh — Royal Wedding",
      `LOCATION:${cfg.venue?.fullAddress || "Arawali Ananta Elite, Sadadi"}`,
      "DESCRIPTION:15 & 16 February 2027 · Arawali Ananta, Sadadi",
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
    showToast("Wedding calendar downloaded");
  });

  document.getElementById("shareBtn")?.addEventListener("click", async () => {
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
