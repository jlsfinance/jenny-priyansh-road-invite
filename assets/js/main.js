document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.WEDDING_CONFIG || {};
  let currentLang = cfg.defaultLang || "hi";
  const audio = initAudioController(cfg);

  initPetals();
  initGates(audio);
  renderJharokhaEvents(cfg);
  initBrushedScratch();
  initCountdown(cfg);
  initRsvp(cfg, () => currentLang);

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "hi";
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-hi][data-en]").forEach((el) => {
      el.textContent = currentLang === "en" ? el.dataset.en : el.dataset.hi;
    });

    document.querySelectorAll("[data-placeholder-hi][data-placeholder-en]").forEach((el) => {
      el.placeholder = currentLang === "en" ? el.dataset.placeholderEn : el.dataset.placeholderHi;
    });

    const toggleFab = document.getElementById("langToggle");
    if (toggleFab) {
      toggleFab.textContent = currentLang === "hi" ? "EN" : "हिं";
    }

    document.querySelectorAll(".lang-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.setLang === currentLang);
    });
  }

  document.getElementById("langToggle")?.addEventListener("click", () => {
    applyLanguage(currentLang === "hi" ? "en" : "hi");
  });

  document.querySelectorAll(".lang-chip").forEach((chip) => {
    chip.addEventListener("click", () => applyLanguage(chip.dataset.setLang));
  });

  applyLanguage(currentLang);
});

function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2500);
}

function initAudioController(cfg) {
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
      const notes = [261.63, 329.63, 392.0, 523.25];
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

function initGates(audio) {
  const gates = document.getElementById("palaceGates");
  const openBtn = document.getElementById("openGates");
  const skipBtn = document.getElementById("skipGates");

  function open(withMusic) {
    gates?.classList.add("opened");
    document.body.classList.remove("locked");
    if (withMusic) audio.play();
  }

  if (new URLSearchParams(window.location.search).get("open") === "1") {
    open(false);
  }

  openBtn?.addEventListener("click", () => open(true));
  skipBtn?.addEventListener("click", () => open(true));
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

  const petals = Array.from({ length: 18 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 5 + Math.random() * 6,
    vy: 0.45 + Math.random() * 0.7,
    vx: (Math.random() - 0.5) * 0.45,
    rot: Math.random() * Math.PI * 2
  }));

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255, 224, 228, 0.72)";
    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.014) * 0.25;
      p.rot += 0.02;
      if (p.y > canvas.height + 18) {
        p.y = -14;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function renderJharokhaEvents(cfg) {
  const grid = document.getElementById("jharokhaGrid");
  const checks = document.getElementById("rsvpChecks");
  const events = cfg.events || [];

  if (grid) {
    grid.replaceChildren();
    events.forEach((evt) => {
      const card = document.createElement("article");
      card.className = "jharokha-card";

      const garland = document.createElement("div");
      garland.className = "jharokha-garland";
      garland.setAttribute("aria-hidden", "true");
      garland.textContent = "🌼🤍🌼 🔔 🌼🤍🌼";

      const body = document.createElement("div");
      body.className = "jharokha-body";

      const date = document.createElement("p");
      date.className = "jharokha-date";
      date.dataset.hi = evt.dateHi;
      date.dataset.en = evt.dateEn;
      date.textContent = evt.dateHi;

      const h3 = document.createElement("h3");
      h3.dataset.hi = evt.titleHi;
      h3.dataset.en = evt.titleEn;
      h3.textContent = evt.titleHi;

      const time = document.createElement("p");
      time.className = "jharokha-time";
      time.dataset.hi = evt.timeHi;
      time.dataset.en = evt.timeEn;
      time.textContent = evt.timeHi;

      const desc = document.createElement("p");
      desc.className = "jharokha-desc";
      desc.dataset.hi = evt.descHi;
      desc.dataset.en = evt.descEn;
      desc.textContent = evt.descHi;

      const mapA = document.createElement("a");
      mapA.className = "map-chip";
      mapA.target = "_blank";
      mapA.rel = "noopener noreferrer";
      mapA.href = cfg.venue?.mapsUrl || "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan";
      mapA.dataset.hi = "📍 मैप पर देखें";
      mapA.dataset.en = "📍 View on maps";
      mapA.textContent = "📍 मैप पर देखें";

      body.append(date, h3, time, desc, mapA);
      card.append(garland, body);
      grid.appendChild(card);
    });
  }

  if (checks) {
    checks.replaceChildren();
    events.forEach((evt) => {
      const lbl = document.createElement("label");
      lbl.className = "b-chk";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.name = "rsvpEvents";
      cb.value = evt.titleEn;
      cb.checked = true;
      const span = document.createElement("span");
      span.dataset.hi = evt.titleHi;
      span.dataset.en = evt.titleEn;
      span.textContent = evt.titleHi;
      lbl.append(cb, span);
      checks.appendChild(lbl);
    });
  }
}

function initBrushedScratch() {
  const box = document.getElementById("scratchBox");
  const canvas = document.getElementById("scratchCanvas");
  const btn = document.getElementById("revealDateBtn");
  if (!box || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let drawing = false;
  let moves = 0;

  function paintGold() {
    const r = box.getBoundingClientRect();
    const w = Math.max(300, Math.round(r.width));
    const h = Math.max(165, Math.round(r.height));
    canvas.width = w;
    canvas.height = h;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#EBD082");
    grad.addColorStop(0.5, "#C99F45");
    grad.addColorStop(1, "#F3DC96");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(100, 62, 14, 0.45)";
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.setLineDash([]);
  }

  paintGold();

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
    ctx.arc(x, y, 26, 0, Math.PI * 2);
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

function initRsvp(cfg, getLang) {
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("rsvpStatus");
  let attend = "yes";

  document.querySelectorAll(".b-attend").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".b-attend").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      attend = b.dataset.attend || "yes";
    });
  });

  document.getElementById("selectAllBtn")?.addEventListener("click", () => {
    document.querySelectorAll('input[name="rsvpEvents"]').forEach((c) => {
      c.checked = true;
    });
    showToast(getLang() === "hi" ? "सभी कार्यक्रम चुने गए" : "All events selected");
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvpName")?.value.trim();
    const guests = document.getElementById("rsvpGuests")?.value || "2";
    if (!name) {
      showToast(getLang() === "hi" ? "कृपया अपना नाम लिखें" : "Please enter your name");
      return;
    }
    const chosen = Array.from(document.querySelectorAll('input[name="rsvpEvents"]:checked')).map(
      (i) => i.value
    );
    localStorage.setItem("bilingual_gates_rsvp", JSON.stringify({ name, guests, attend, chosen }));

    const msg = `Jai Shri Ganesh! RSVP for Jenny & Priyansh (15–16 Feb 2027, Arawali Ananta):\nName: ${name}\nStatus: ${
      attend === "yes" ? "Joyfully Accept" : "Sending Blessings"
    }\nGuests: ${guests}\nEvents: ${chosen.join(", ") || "All"}`;
    const waUrl = `https://wa.me/${cfg.whatsappPhone || "919800011111"}?text=${encodeURIComponent(msg)}`;

    if (statusEl) {
      statusEl.replaceChildren();
      const p = document.createElement("p");
      p.textContent =
        getLang() === "hi"
          ? `धन्यवाद ${name}! आपकी स्वीकृति (${guests} अतिथि) सहेजी गई है।`
          : `Thank you, ${name}! Your RSVP (${guests} guest(s)) is saved.`;
      const a = document.createElement("a");
      a.className = "wa-cta";
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = getLang() === "hi" ? "WhatsApp पर भेजें ›" : "Send on WhatsApp ›";
      statusEl.append(p, a);
      statusEl.classList.add("show");
    }
    showToast(getLang() === "hi" ? "स्वीकृति सहेजी गई!" : "RSVP saved!");
  });
}
