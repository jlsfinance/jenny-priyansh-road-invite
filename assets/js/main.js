document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.WEDDING_CONFIG || {};
  const audio = initAudioController(cfg);
  initDoorsGate(audio);
  initFloatingPetals();
  initOvalScratch();
  initCountdown(cfg);
  renderJourneyAndRsvp(cfg);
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

  function startSynthFallback() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      synthCtx = synthCtx || new Ctx();
      if (synthCtx.state === "suspended") synthCtx.resume();
      const notes = [293.66, 329.63, 392.0, 440.0];
      let idx = 0;
      const pulse = () => {
        if (!playing || !synthCtx) return;
        const osc = synthCtx.createOscillator();
        const g = synthCtx.createGain();
        osc.frequency.value = notes[idx % notes.length];
        g.gain.setValueAtTime(0.001, synthCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.03, synthCtx.currentTime + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, synthCtx.currentTime + 1.0);
        osc.connect(g);
        g.connect(synthCtx.destination);
        osc.start();
        osc.stop(synthCtx.currentTime + 1.05);
        idx += 1;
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
  }

  btn?.addEventListener("click", () => (playing ? pause() : play()));
  return { play, pause };
}

function initDoorsGate(audio) {
  const gate = document.getElementById("doorsGate");
  const openBtn = document.getElementById("openDoors");
  const skipBtn = document.getElementById("skipDoors");

  function open(withMusic) {
    gate?.classList.add("opened");
    document.body.classList.remove("locked");
    if (withMusic) audio.play();
  }

  if (new URLSearchParams(window.location.search).get("open") === "1") {
    open(false);
  }

  openBtn?.addEventListener("click", () => open(true));
  skipBtn?.addEventListener("click", () => open(true));
}

function initFloatingPetals() {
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

  const petals = Array.from({ length: 18 }, (_, i) => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 5 + Math.random() * 5,
    vy: 0.45 + Math.random() * 0.75,
    vx: (Math.random() - 0.5) * 0.4,
    rot: Math.random() * Math.PI * 2,
    tint: i % 2 === 0 ? "rgba(235, 184, 180, 0.7)" : "rgba(229, 185, 90, 0.55)"
  }));

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
      p.rot += 0.02;
      if (p.y > canvas.height + 16) {
        p.y = -14;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function initOvalScratch() {
  const box = document.getElementById("scratchBox");
  const canvas = document.getElementById("scratchCanvas");
  const btn = document.getElementById("revealDateBtn");
  if (!box || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let drawing = false;
  let moves = 0;

  function paint() {
    const w = 246;
    const h = 318;
    canvas.width = w;
    canvas.height = h;
    const grad = ctx.createRadialGradient(w * 0.4, h * 0.35, 10, w / 2, h / 2, 180);
    grad.addColorStop(0, "#FAF2EE");
    grad.addColorStop(0.55, "#ECE7DC");
    grad.addColorStop(1, "#D8DFCE");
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
    ctx.arc(x, y, 24, 0, Math.PI * 2);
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

function renderJourneyAndRsvp(cfg) {
  const track = document.getElementById("journeyList");
  const checks = document.getElementById("rsvpEvents");
  const items = cfg.journeyEvents || [];

  if (track) {
    track.replaceChildren();
    items.forEach((evt) => {
      const card = document.createElement("article");
      card.className = `journey-item side-${evt.side || "left"}`;

      const day = document.createElement("p");
      day.className = "journey-day";
      day.textContent = evt.day;

      const h3 = document.createElement("h3");
      h3.textContent = evt.title;

      const time = document.createElement("p");
      time.className = "journey-time";
      time.textContent = evt.time;

      const dress = document.createElement("div");
      dress.className = "dress-card";

      const dt = document.createElement("span");
      dt.className = "dress-title";
      dt.textContent = "DRESS CODE";

      const ds = document.createElement("span");
      ds.className = "dress-sub";
      ds.textContent = evt.dressSubtitle;

      const swList = document.createElement("div");
      swList.className = "swatch-list";
      (evt.swatches || []).forEach((s) => {
        const row = document.createElement("div");
        row.className = "swatch-row";
        const dot = document.createElement("span");
        dot.className = "swatch-dot";
        dot.style.background = s.hex;
        const lbl = document.createElement("span");
        lbl.textContent = s.name;
        row.append(dot, lbl);
        swList.appendChild(row);
      });

      dress.append(dt, ds, swList);
      card.append(day, h3, time, dress);
      track.appendChild(card);
    });
  }

  if (checks) {
    checks.replaceChildren();
    items.forEach((evt) => {
      const lbl = document.createElement("label");
      lbl.className = "check-lbl";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.name = "rsvpEvents";
      cb.value = evt.title;
      cb.checked = true;
      const span = document.createElement("span");
      span.textContent = `${evt.title} (${evt.day})`;
      lbl.append(cb, span);
      checks.appendChild(lbl);
    });
  }
}

function initRsvp(cfg) {
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("rsvpStatus");
  let attend = "yes";

  document.querySelectorAll(".attend-choice").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".attend-choice").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      attend = b.dataset.attend || "yes";
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvpName")?.value.trim();
    const phone = document.getElementById("rsvpPhone")?.value.trim();
    const guests = document.getElementById("rsvpGuests")?.value || "2";
    if (!name) {
      showToast("Please enter your name");
      return;
    }
    const chosen = Array.from(document.querySelectorAll('input[name="rsvpEvents"]:checked')).map(
      (i) => i.value
    );
    localStorage.setItem("stained_glass_rsvp", JSON.stringify({ name, phone, guests, attend, chosen }));

    const msg = `Jai Shri Ganesh! RSVP for Jenny & Priyansh (15–16 Feb 2027, Arawali Ananta):\nName: ${name}\nResponse: ${
      attend === "yes" ? "Yes, with all our love!" : "With love, can't make it"
    }\nGuests: ${guests}\nCelebrations: ${chosen.join(", ") || "All"}`;
    const wa = `https://wa.me/${cfg.whatsappPhone || "919800011111"}?text=${encodeURIComponent(msg)}`;

    if (statusEl) {
      statusEl.replaceChildren();
      const p = document.createElement("p");
      p.textContent = `Thank you, ${name}! Your RSVP (${guests} guest(s)) is saved.`;
      const a = document.createElement("a");
      a.className = "wa-cta";
      a.href = wa;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Open WhatsApp Message ↗";
      statusEl.append(p, a);
      statusEl.classList.add("show");
    }
    showToast("RSVP saved!");
  });
}

function initCalAndShare(cfg) {
  document.getElementById("addCalBtn")?.addEventListener("click", () => {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//JennyPriyansh//StainedGlass//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@jennypriyansh-sg`,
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
    showToast("Calendar invite downloaded");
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
