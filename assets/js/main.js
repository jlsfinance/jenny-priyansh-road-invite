document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.WEDDING_CONFIG || {};
  const audio = initMusicPlayer(cfg);
  initSunGate(audio);
  initSaltScratch();
  initCountdown(cfg);
  renderChaptersAndChecks(cfg);
  initLazyMap(cfg);
  initRsvp(cfg);
  initShare(cfg);
});

function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2500);
}

function downloadChapterIcs(chap, cfg) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JennyPriyansh//KutchRann//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@jennypriyansh-kutch`,
    "DTSTART:20270215T050000Z",
    "DTEND:20270216T180000Z",
    `SUMMARY:Jenny & Priyansh — ${chap.title}`,
    `LOCATION:${cfg.venue?.fullAddress || "Arawali Ananta, Sadadi"}`,
    `DESCRIPTION:${chap.desc}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Jenny-Priyansh-Chapter.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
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

  function startSynthFallback() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      synthCtx = synthCtx || new Ctx();
      if (synthCtx.state === "suspended") synthCtx.resume();
      const notes = [293.66, 369.99, 440.0, 587.33];
      let idx = 0;
      const tick = () => {
        if (!playing || !synthCtx) return;
        const osc = synthCtx.createOscillator();
        const g = synthCtx.createGain();
        osc.frequency.value = notes[idx % notes.length];
        g.gain.setValueAtTime(0.001, synthCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.03, synthCtx.currentTime + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, synthCtx.currentTime + 1.0);
        osc.connect(g);
        g.connect(synthCtx.destination);
        osc.start();
        osc.stop(synthCtx.currentTime + 1.05);
        idx += 1;
      };
      tick();
      synthTimer = setInterval(tick, 1200);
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

function initSunGate(audio) {
  const gate = document.getElementById("sunGate");
  const sunBtn = document.getElementById("riseSun");
  const enterBtn = document.getElementById("enterCelebrations");
  const skipBtn = document.getElementById("skipGate");
  let startY = null;

  function toStage2() {
    gate?.classList.add("stage-2");
  }

  function enterSite(withMusic) {
    gate?.classList.add("opened");
    document.body.classList.remove("locked");
    if (withMusic) audio.play();
  }

  if (new URLSearchParams(window.location.search).get("open") === "1") {
    enterSite(false);
  }

  sunBtn?.addEventListener("pointerdown", (e) => {
    startY = e.clientY;
  });
  sunBtn?.addEventListener("pointermove", (e) => {
    if (startY !== null && startY - e.clientY > 28) {
      startY = null;
      toStage2();
    }
  });
  sunBtn?.addEventListener("click", toStage2);
  enterBtn?.addEventListener("click", () => enterSite(true));
  skipBtn?.addEventListener("click", () => enterSite(true));
}

function initSaltScratch() {
  const box = document.getElementById("scratchBox");
  const canvas = document.getElementById("scratchCanvas");
  const btn = document.getElementById("revealDateBtn");
  if (!box || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let drawing = false;
  let moves = 0;

  function paintSalt() {
    const r = box.getBoundingClientRect();
    const w = Math.max(300, Math.round(r.width));
    const h = Math.max(190, Math.round(r.height));
    canvas.width = w;
    canvas.height = h;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#EEDCC5");
    grad.addColorStop(0.5, "#F9F4EE");
    grad.addColorStop(1, "#DFD5DE");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(180, 150, 175, 0.32)";
    ctx.lineWidth = 2;
    for (let x = 20; x < w; x += 44) {
      for (let y = 20; y < h; y += 44) {
        ctx.strokeRect(x, y, 28, 28);
      }
    }
  }

  paintSalt();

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
      if (samples > 0 && cleared / samples >= 0.4) reveal();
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

function renderChaptersAndChecks(cfg) {
  const grid = document.getElementById("chaptersGrid");
  const checks = document.getElementById("rsvpChecks");
  const list = cfg.chapters || [];

  if (grid) {
    grid.replaceChildren();
    list.forEach((c) => {
      const frame = document.createElement("div");
      frame.className = "bandhani-frame";

      const inner = document.createElement("article");
      inner.className = "silk-card";

      const script = document.createElement("p");
      script.className = "chapter-script";
      script.textContent = c.chapter;

      const sub = document.createElement("p");
      sub.className = "silk-italic";
      sub.textContent = c.subtitle;

      const title = document.createElement("h3");
      title.className = "chapter-title";
      title.textContent = c.title;

      const date = document.createElement("p");
      date.className = "chapter-date";
      date.textContent = c.date;

      const time = document.createElement("p");
      time.className = "chapter-time";
      time.textContent = c.time;

      const desc = document.createElement("p");
      desc.className = "chapter-desc";
      desc.textContent = c.desc;

      const theme = document.createElement("p");
      theme.className = "chapter-theme";
      theme.textContent = c.theme;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-chapter-btn";
      btn.textContent = "CALENDAR";
      btn.addEventListener("click", () => {
        downloadChapterIcs(c, cfg);
        showToast(`${c.chapter} added to calendar`);
      });

      inner.append(script, sub, title, date, time, desc, theme, btn);
      frame.appendChild(inner);
      grid.appendChild(frame);
    });
  }

  if (checks) {
    checks.replaceChildren();
    list.forEach((c) => {
      const lbl = document.createElement("label");
      lbl.className = "chk-card";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.name = "rsvpEvents";
      cb.value = c.title;
      cb.checked = true;
      const span = document.createElement("span");
      span.textContent = c.title;
      lbl.append(cb, span);
      checks.appendChild(lbl);
    });
  }
}

function initLazyMap(cfg) {
  const slot = document.getElementById("mapSlot");
  const btn = document.getElementById("loadMapBtn");
  btn?.addEventListener("click", () => {
    if (!slot) return;
    const iframe = document.createElement("iframe");
    iframe.title = "Map to Arawali Ananta Elite Sadri";
    iframe.src = cfg.venue?.embedUrl || "https://maps.google.com/maps?q=Arawali%20Ananta%20Elite%20Sadri%20Rajasthan&t=&z=14&ie=UTF8&iwloc=&output=embed";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    slot.replaceChildren(iframe);
  });
}

function initRsvp(cfg) {
  const form = document.getElementById("rsvpForm");
  const statusEl = document.getElementById("rsvpStatus");
  let attend = "yes";

  document.querySelectorAll(".acc-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".acc-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      attend = b.dataset.attend || "yes";
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvpName")?.value.trim();
    const guests = document.getElementById("rsvpGuests")?.value || "2 guests";
    const phone = document.getElementById("rsvpPhone")?.value.trim();
    if (!name) {
      showToast("Please enter your name");
      return;
    }
    const chosen = Array.from(document.querySelectorAll('input[name="rsvpEvents"]:checked')).map(
      (i) => i.value
    );
    localStorage.setItem("kutch_rann_rsvp", JSON.stringify({ name, guests, phone, attend, chosen }));
    const text = `Namaste! RSVP for Jenny & Priyansh (15–16 Feb 2027, Arawali Ananta):\nName: ${name}\nAttendance: ${
      attend === "yes" ? "Joyfully accept" : "Regretfully decline"
    }\nGuests: ${guests}\nChapters: ${chosen.join(", ") || "All"}`;
    const waUrl = `https://wa.me/${cfg.whatsappPhone || "919800011111"}?text=${encodeURIComponent(text)}`;

    if (statusEl) {
      statusEl.replaceChildren();
      const p = document.createElement("p");
      p.textContent = `Thank you, ${name}! Your RSVP (${guests}) is saved.`;
      const a = document.createElement("a");
      a.className = "wa-cta";
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Send on WhatsApp →";
      statusEl.append(p, a);
      statusEl.classList.add("show");
    }
    showToast("RSVP saved!");
  });
}

function initShare() {
  document.getElementById("dockShareBtn")?.addEventListener("click", async () => {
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
