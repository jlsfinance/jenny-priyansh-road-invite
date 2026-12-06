/* The Golden Thread — storybook, scratch, flip cards & audio engine */
(() => {
  'use strict';
  const C = Object.assign({ bride: 'Jenny', groom: 'Priyansh', chapters: [], events: [], places: [], reveals: [] }, window.WEDDING || {});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* ---------- config -> page ---------- */
  $$('[data-c]').forEach(el => { const v = C[el.dataset.c]; if (v) el.textContent = v; });
  $$('[data-mono]').forEach(el => { el.textContent = `${String(C.bride)[0]}&${String(C.groom)[0]}`; });
  $$('[data-initial]').forEach(el => { el.textContent = String(C[el.dataset.initial] || '').charAt(0); });
  document.title = `${C.bride} weds ${C.groom} · ${C.storyTitle}`;
  const guest = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
  if (guest) $('#guestName').textContent = guest;

  /* ---------- storybook ---------- */
  const deck = $('#bookDeck'), dotsBox = $('#bookDots'), fill = $('#threadFill');
  const prevBtn = $('#pgPrev'), nextBtn = $('#pgNext');
  let idx = 0;
  C.chapters.forEach((ch, i) => {
    const page = mk('article', 'page' + (i % 2 ? ' flip' : ''));
    const ph = mk('div', 'ph');
    if (ch.photo) {
      const bg = new Image(); bg.src = ch.photo; bg.className = 'bg'; bg.alt = ''; bg.setAttribute('aria-hidden', 'true');
      const im = new Image(); im.src = ch.photo; im.className = 'fg'; im.alt = ch.title; im.loading = i > 1 ? 'lazy' : 'eager';
      ph.append(bg, im);
    }
    const tx = mk('div', 'pg-text');
    tx.append(mk('p', 'pg-num', ch.n));
    if (ch.year) tx.append(mk('span', 'pg-year', ch.year));
    tx.append(mk('h3', 'pg-title', ch.title), mk('p', 'pg-body', ch.text));
    if (ch.quote) tx.append(mk('p', 'pg-quote', ch.quote));
    if (ch.caption) tx.append(mk('p', 'pg-caption', ch.caption));
    const orn = svgEl('svg', { class: 'pg-orn', viewBox: '0 0 40 40' });
    orn.append(svgEl('use', { href: '#leaf', x: 10, y: 2, width: 20, height: 36, style: 'color:#C2A15C' }));
    tx.append(orn);
    page.append(ph, tx);
    deck.append(page);
    const d = mk('button', ''); d.type = 'button'; d.setAttribute('aria-label', `${ch.n}: ${ch.title}`);
    d.addEventListener('click', () => go(i));
    dotsBox.append(d);
  });
  const pages = $$('.page', deck), dots = $$('button', dotsBox);
  const swipeMode = () => matchMedia('(max-width:900px)').matches;
  function setActive(i) {
    if (!pages.length) return;
    idx = clamp(i, 0, pages.length - 1);
    pages.forEach((p, n) => {
      p.classList.toggle('active', n === idx);
      p.classList.toggle('prev', n === idx - 1);
      p.classList.toggle('next', n === idx + 1);
    });
    dots.forEach((d, n) => d.classList.toggle('on', n === idx));
    fill.style.width = ((idx + 1) / pages.length * 100) + '%';
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === pages.length - 1;
    if (idx === pages.length - 1) burst(60);
  }
  function go(i) {
    const was = idx;
    setActive(i);
    if (swipeMode() && idx !== was) pages[idx].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  }
  let scrollT;
  deck.addEventListener('scroll', () => {
    if (!swipeMode()) return;
    clearTimeout(scrollT);
    scrollT = setTimeout(() => {
      const mid = deck.scrollLeft + deck.clientWidth / 2;
      let best = 0, bestD = Infinity;
      pages.forEach((p, n) => { const d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - mid); if (d < bestD) { bestD = d; best = n; } });
      if (best !== idx) setActive(best);
    }, 90);
  }, { passive: true });
  prevBtn.addEventListener('click', () => go(idx - 1));
  nextBtn.addEventListener('click', () => go(idx + 1));
  addEventListener('keydown', e => {
    if (!$('#book')?.getBoundingClientRect || e.metaKey || e.ctrlKey) return;
    const r = $('#book').getBoundingClientRect();
    if (r.top > innerHeight * .6 || r.bottom < innerHeight * .4) return;
    if (e.key === 'ArrowRight') go(idx + 1);
    if (e.key === 'ArrowLeft') go(idx - 1);
  });
  let sx = 0, sy = 0, swiping = false;
  deck.addEventListener('pointerdown', e => { if (swipeMode()) return; swiping = true; sx = e.clientX; sy = e.clientY; });
  deck.addEventListener('pointerup', e => {
    if (!swiping || swipeMode()) return; swiping = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1));
  });
  go(0);

  /* ---------- event flip cards ---------- */
  const mapsLink = e => e.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([e.venue, e.address].filter(Boolean).join(', '))}`;
  const groups = $('#evGroups');
  (C.places.length ? C.places : [{ key: '' }]).forEach(pl => {
    const list = C.events.filter(e => !pl.key || e.place === pl.key);
    if (!list.length) return;
    const wrap = mk('div', 'ev-group ' + (pl.key || ''));
    const head = mk('div', 'ev-group-head');
    if (pl.line) head.append(mk('p', 'line', pl.line));
    const h3 = mk('h3', '', pl.name);
    if (pl.native) h3.prepend(mk('span', 'native hi', pl.native));
    head.append(h3);
    if (pl.sub) head.append(mk('small', '', pl.sub));
    const grid = mk('div', 'ev-grid');
    list.forEach(e => {
      const card = mk('article', 'ev-flip reveal' + (e.main ? ' main' : ''));
      card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-expanded', 'false');
      card.setAttribute('aria-label', e.name + ' — open for details');
      const inner = mk('div', 'flip-inner');
      const [dd = '', mon = ''] = String(e.date || '').split(' ');

      const front = mk('div', 'face front');
      const ic = svgEl('svg', { class: 'ev-ic', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
      ic.append(svgEl('use', { href: '#ic-' + (e.icon || 'temple') }));
      front.append(ic, mk('h4', '', e.name));
      if (e.tag) front.append(mk('span', 'tag', e.tag));
      front.append(mk('p', 'f-date', `${dd} ${mon.slice(0, 3)}${e.day ? ' · ' + e.day.slice(0, 3) : ''}`));
      front.append(mk('span', 'hint', 'tap to open'));

      const back = mk('div', 'face back');
      back.append(mk('h4', '', e.name));
      (e.lines || [e.time]).filter(Boolean).forEach(t => back.append(mk('p', 'time', t)));
      if (e.venue) back.append(mk('p', 'venue', e.venue));
      if (e.address) back.append(mk('p', 'addr', e.address));
      if (e.note) back.append(mk('p', 'note', e.note));
      const a = mk('a', 'dir', 'Directions →'); a.href = mapsLink(e); a.target = '_blank'; a.rel = 'noopener'; back.append(a);
      back.append(mk('span', 'hint', 'tap to close'));

      inner.append(front, back); card.append(inner); grid.append(card);
      const toggle = () => card.setAttribute('aria-expanded', card.classList.toggle('flipped'));
      card.addEventListener('click', ev => { if (ev.target.closest('a')) return; toggle(); });
      card.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); } });
    });
    wrap.append(head, grid); groups.append(wrap);
  });
  const mainEv = C.events.find(e => e.main);
  if (mainEv) {
    $('#mName').textContent = mainEv.tag ? `${mainEv.tag} · ${mainEv.name}` : mainEv.name;
    $('#mTime').textContent = mainEv.time || '';
    $('#mVenue').textContent = mainEv.venue || '';
    $('#mMap').href = mapsLink(mainEv);
  }

  /* ---------- glowing frames on each section ---------- */
  $$('#book, #events, #dates, #invite-sec').forEach(sec => {
    const f = mk('div', 'glow-frame'); f.setAttribute('aria-hidden', 'true');
    ['tl', 'tr', 'bl', 'br'].forEach(pos => {
      const sv = svgEl('svg', { class: 'gf-corner ' + pos });
      sv.append(svgEl('use', { href: '#filigree' }));
      f.append(sv);
    });
    sec.prepend(f);
  });

  /* ---------- scratch cards ---------- */
  const row = $('#scratchRow');
  C.reveals.forEach(rv => {
    const card = mk('div', 'scratch reveal');
    const under = mk('div', 'sc-under');
    under.append(mk('p', 'eyebrow', rv.eyebrow), mk('p', 'date', rv.date), mk('p', 'detail', rv.detail), mk('p', 'venue', rv.venue));
    const cv = mk('canvas', 'sc-canvas');
    const btn = mk('button', 'sc-reveal', 'reveal'); btn.type = 'button';
    card.append(under, cv, btn); row.append(card);
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    let painted = false, drawing = false, moves = 0;
    function paint() {
      const r = card.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      cv.width = r.width * dpr; cv.height = r.height * dpr; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, '#8C4B5B'); g.addColorStop(.42, '#C08A88'); g.addColorStop(.56, '#C2A15C'); g.addColorStop(1, '#8C4B5B');
      ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
      ctx.fillStyle = 'rgba(246,231,192,.38)';
      for (let y = 10; y < r.height; y += 18) for (let x = ((y / 18) % 2 ? 9 : 0) + 8; x < r.width; x += 18) { ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 6.3); ctx.fill(); }
      ctx.fillStyle = '#FBEFD6'; ctx.textAlign = 'center';
      ctx.font = '500 13px Jost, sans-serif';
      ctx.fillText((rv.hint || 'Scratch to reveal').toUpperCase(), r.width / 2, r.height / 2 + 4);
      ctx.font = '300 34px "Great Vibes", cursive';
      ctx.fillText('✦', r.width / 2, r.height / 2 - 30);
      painted = true;
    }
    function erase(e) {
      const r = cv.getBoundingClientRect();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 28, 0, 6.3); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      if (++moves % 10 === 0 && cleared() > .42) done();
    }
    function cleared() {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let clear = 0;
      for (let i = 3; i < d.length; i += 4 * 40) { if (d[i] < 40) clear++; }
      return clear / (d.length / (4 * 40));
    }
    const done = () => {
      if (card.classList.contains('done')) return;
      card.classList.add('done'); burst(40);
      const cw = $('#cdWrap'); if (cw) cw.classList.add('show');
      const hint = $('#cdHint'); if (hint) hint.classList.add('gone');
    };
    cv.addEventListener('pointerdown', e => { drawing = true; cv.setPointerCapture(e.pointerId); erase(e); });
    cv.addEventListener('pointermove', e => { if (drawing) erase(e); });
    cv.addEventListener('pointerup', () => { drawing = false; });
    btn.addEventListener('click', done);
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting && !painted) { paint(); o.disconnect(); } }, { threshold: .2 }).observe(card);
    addEventListener('resize', () => { if (painted && !card.classList.contains('done')) { moves = 0; paint(); } });
    if (reduce) done();
  });

  /* ---------- countdown ---------- */
  const target = C.weddingDate ? new Date(C.weddingDate) : null, cd = $('#countdown');
  function tick() {
    if (!target || isNaN(target)) { cd.hidden = true; return; }
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
    cd.querySelector('[data-u=d]').textContent = d;
    cd.querySelector('[data-u=h]').textContent = String(h).padStart(2, '0');
    cd.querySelector('[data-u=m]').textContent = String(m).padStart(2, '0');
    cd.querySelector('[data-u=s]').textContent = String(s).padStart(2, '0');
  }
  tick(); setInterval(tick, 1000);

  /* ---------- string lights on the hero ---------- */
  $$('path.lights').forEach(p => {
    const L = p.getTotalLength(), step = +p.dataset.step || 26, g = svgEl('g', {});
    for (let l = step / 2, i = 0; l < L; l += step, i++) {
      const pt = p.getPointAtLength(l);
      g.append(svgEl('circle', { cx: pt.x, cy: pt.y + 3, r: 3, fill: '#F6E7C0', style: `filter:drop-shadow(0 0 4px #EBD9A8);opacity:${.55 + (i % 3) * .15}` }));
    }
    p.parentNode.insertBefore(g, p.nextSibling);
  });

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- petals ---------- */
  const cv = $('#petals'), cx = cv.getContext('2d');
  const COLORS = ['#C2A15C', '#EBD9A8', '#F6E7C0', '#E2A9A6', '#FFF6F0', '#B4707E'];
  let petals = [], raf = 0, W = 0, H = 0;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  function burst(n = 80) {
    if (reduce) return;
    for (let i = 0; i < n; i++) petals.push({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vy: 1 + Math.random() * 1.8, vx: (Math.random() - .5) * .6, r: 4 + Math.random() * 5, rot: Math.random() * 6.3, vr: (Math.random() - .5) * .08, ph: Math.random() * 6.3, c: COLORS[(Math.random() * COLORS.length) | 0] });
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function loop() {
    cx.clearRect(0, 0, W, H);
    petals.forEach(p => {
      p.y += p.vy; p.ph += .03; p.x += p.vx + Math.sin(p.ph) * .7; p.rot += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.globalAlpha = .85;
      cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .55 * Math.abs(Math.cos(p.ph)) + 1, 0, 0, 6.3); cx.fill(); cx.restore();
    });
    petals = petals.filter(p => p.y < H + 30);
    raf = petals.length ? requestAnimationFrame(loop) : 0;
    if (!raf) cx.clearRect(0, 0, W, H);
  }

  /* ---------- music (local kesariya.mp3 or soft Raga Mohanam / Bhoopali synth) ---------- */
  let actx, master, bus, playing = false, timer, audioEl, offsetApplied = false;
  let useExternal = Boolean(C.musicSrc);
  const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880];
  function impulse(sec, decay) {
    const len = actx.sampleRate * sec, b = actx.createBuffer(2, len, actx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  function initSynth() {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = 0;
    const comp = actx.createDynamicsCompressor(), conv = actx.createConvolver();
    conv.buffer = impulse(3.4, 2.6);
    const wet = actx.createGain(); wet.gain.value = .5; const dry = actx.createGain(); dry.gain.value = .75;
    bus = actx.createGain(); bus.connect(dry); bus.connect(conv); conv.connect(wet);
    dry.connect(master); wet.connect(master); master.connect(comp); comp.connect(actx.destination);
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; lp.connect(bus);
    [[73.42, .05], [146.83, .045], [220, .03], [293.66, .02]].forEach(([f, g]) => [-5, 5].forEach(det => {
      const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      const gn = actx.createGain(); gn.gain.value = g * .5;
      const lfo = actx.createOscillator(); lfo.frequency.value = .06 + Math.random() * .12;
      const lg = actx.createGain(); lg.gain.value = g * .3; lfo.connect(lg); lg.connect(gn.gain);
      o.connect(gn); gn.connect(lp); o.start(); lfo.start();
    }));
  }
  function flute(f, t, dur) {
    const o = actx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f * .985, t); o.frequency.exponentialRampToValueAtTime(f, t + .2);
    const o2 = actx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
    const g2 = actx.createGain(); g2.gain.value = .06;
    const vib = actx.createOscillator(); vib.frequency.value = 5.2;
    const vg = actx.createGain(); vg.gain.value = f * .005; vib.connect(vg); vg.connect(o.frequency);
    const g = actx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + .14);
    g.gain.setValueAtTime(.075, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0004, t + dur + .9);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus);
    [o, o2, vib].forEach(n => { n.start(t); n.stop(t + dur + 1); });
  }
  let ni = 3;
  function phrase() {
    if (!playing) return;
    const t0 = actx.currentTime + .06; let t = t0, n = 3 + ((Math.random() * 4) | 0);
    for (let i = 0; i < n; i++) {
      ni = clamp(ni + [-2, -1, -1, 1, 1, 2, 0][(Math.random() * 7) | 0], 0, SCALE.length - 1);
      const dur = [.55, .8, .8, 1.1, 1.6][(Math.random() * 5) | 0] * (i === n - 1 ? 2 : 1);
      flute(SCALE[ni], t, dur); t += dur;
    }
    timer = setTimeout(phrase, (t - t0 + 1.4 + Math.random() * 2.2) * 1000);
  }
  function setPlaying(on) {
    playing = on; document.body.classList.toggle('playing', on);
    if (useExternal) {
      if (!audioEl) {
        audioEl = new Audio(C.musicSrc);
        audioEl.loop = true;
        audioEl.volume = typeof C.musicVolume === 'number' ? C.musicVolume : 0.55;
        audioEl.addEventListener('error', () => {
          useExternal = false;
          if (playing) setPlaying(true);
        });
      }
      if (on) {
        if (!offsetApplied && C.musicStartSec > 0) {
          offsetApplied = true;
          if (audioEl.readyState >= 1) {
            try { audioEl.currentTime = C.musicStartSec; } catch (_) {}
          } else {
            audioEl.addEventListener('loadedmetadata', () => {
              try { audioEl.currentTime = C.musicStartSec; } catch (_) {}
            }, { once: true });
          }
        }
        audioEl.play().catch(() => {
          if (audioEl.error) { useExternal = false; setPlaying(true); }
        });
      } else {
        audioEl.pause();
      }
      return;
    }
    try {
      if (!actx) initSynth();
      clearTimeout(timer);
      if (on) { actx.resume(); master.gain.cancelScheduledValues(actx.currentTime); master.gain.setTargetAtTime(.7, actx.currentTime, 1.2); phrase(); }
      else { master.gain.setTargetAtTime(0, actx.currentTime, .4); setTimeout(() => !playing && actx.suspend(), 1500); }
    } catch (_) { playing = false; document.body.classList.remove('playing'); }
  }
  $('#music').addEventListener('click', () => setPlaying(!playing));

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: .09, prevent: n => !!(n && n.closest && n.closest('#lightbox, .sc-canvas')) });
    const rafL = t => { lenis.raf(t); requestAnimationFrame(rafL); }; requestAnimationFrame(rafL);
    lenis.stop();
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return; const el = document.querySelector(a.getAttribute('href'));
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -10, duration: 1.4 }); }
    });
  }

  /* ---------- envelope gate ---------- */
  const gate = $('#gate');
  document.body.classList.add('locked');
  function openGate(withMusic) {
    if (gate.classList.contains('opening')) return;
    gate.classList.add('opening');
    if (withMusic) setPlaying(true);
    setTimeout(() => { gate.classList.add('open'); document.body.classList.remove('locked'); if (lenis) lenis.start(); burst(70); }, 900);
    setTimeout(() => gate.remove(), 2100);
  }
  $('#openInvite').addEventListener('click', () => openGate(true));
  $('#openQuiet').addEventListener('click', () => openGate(false));
  if (new URLSearchParams(location.search).get('open') === '1') openGate(false);

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  document.addEventListener('click', e => {
    const ph = e.target.closest && e.target.closest('.page .ph');
    if (!ph) return; const im = ph.querySelector('img.fg'); if (!im) return;
    lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = im.alt; lb.hidden = false;
  });
  lb.addEventListener('click', () => { lb.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

  /* ---------- save all dates (.ics) ---------- */
  $('#addCal').addEventListener('click', () => {
    const fmt = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const esc = s => String(s || '').replace(/([,;\\])/g, '\\$1');
    const evs = C.events.filter(e => e.start && !isNaN(new Date(e.start)));
    if (!evs.length) return;
    const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GoldenThread//EN', 'CALSCALE:GREGORIAN'];
    evs.forEach((e, i) => {
      const s = new Date(e.start), en = new Date(s.getTime() + (e.hours || 3) * 3600e3);
      out.push('BEGIN:VEVENT', `UID:${s.getTime()}-${i}@golden-thread`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(s)}`, `DTEND:${fmt(en)}`,
        `SUMMARY:${esc(`${e.name} · ${C.bride} weds ${C.groom}`)}`, `LOCATION:${esc([e.venue, e.address].filter(Boolean).join(', '))}`,
        `DESCRIPTION:${esc((e.lines || [e.time]).filter(Boolean).join(' | '))}`, 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/calendar' }));
    a.download = `${C.bride}-${C.groom}-wedding.ics`;
    document.body.appendChild(a); a.click(); a.remove();
  });
})();
