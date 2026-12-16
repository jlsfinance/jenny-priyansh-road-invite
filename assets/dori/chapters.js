window.doriChapters = function (config, context) {
  'use strict';
  const { signal, params } = context;
  const $ = s => document.querySelector(s);
  const stage = $('#dori'), book = $('#chapters'), tools = $('.tools');
  const guide = $('#guide'), menu = $('#guide-button'), music = $('#song'), sound = $('#sound');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = n => Math.min(1, Math.max(0, n));
  const set = (el, props) => Object.entries(props).forEach(([k, v]) => el.style.setProperty('--' + k, v));
  const chapters = [...book.querySelectorAll('.chapter:not([hidden])')];
  const endColour = {
    family: '#fff2e8',
    date: '#f6e0db',
    celebrations: '#f6e6ed',
    keepsakes: '#e4d1e3',
    details: '#fff1e8',
    venue: '#f5dfe0',
    reply: '#482035'
  };
  chapters.forEach((node, i) => node.style.setProperty('--incoming', endColour[chapters[i - 1]?.id] || '#fff5ea'));
  let reading = false, screenFrame = 0, flight = 0;
  history.scrollRestoration = 'manual';

  chapters.forEach((el, ix) => {
    const sky = document.createElement('div');
    sky.className = 'atmosphere';
    sky.setAttribute('aria-hidden', 'true');
    const bands = Math.min(4, Math.max(el.id === 'reply' ? 2 : 1, el.querySelectorAll('.occasion,.print').length));
    for (let b = 0; b < bands; b++) {
      const stem = document.createElement('div');
      stem.className = 'blossom' + ((ix + b) % 2 ? ' east-bloom' : '');
      set(stem, { y: ((b + (ix % 2 ? 0.066 : 0.12)) * 100 / bands) + '%', phase: -ix * 1.75 + 's' });
      sky.append(stem);
      if (el.id === 'celebrations' || el.id === 'details') {
        const moth = document.createElement('span');
        moth.className = 'butterfly' + (b % 2 ? ' west' : '');
        set(moth, { y: ((b + 0.43) * 100 / bands) + '%', phase: -(ix * 0.4 + b * 2.1) + 's' });
        moth.append(document.createElement('i'), document.createElement('i'));
        sky.append(moth);
      }
      for (let n = 0; n < 3; n++) {
        const point = document.createElement('i');
        point.className = n % 2 ? 'mote' : 'flake';
        const edge = (n * 13 + ix * 21) % 16;
        set(point, {
          x: (n % 2 ? 98 - edge : 2 + edge) + '%',
          y: ((b + ((n * 27 + ix * 11) % 93) / 100) * 100 / bands) + '%',
          size: (5 + n % 7) + 'px',
          period: (8 + n % 5 * 1.34) + 's',
          phase: -(ix + 3 * n + b) * 1.49 + 's'
        });
        sky.append(point);
      }
    }
    el.prepend(sky);
  });

  const headingObserver = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio >= 0.4) target.classList.add('written');
      else if (!intersectionRatio) target.classList.remove('written');
    }
  }, { threshold: [0, 0.4] });
  book.querySelectorAll('.chapter:not([hidden]) h2').forEach(el => headingObserver.observe(el));

  for (let i = 0; i < 21; i++) {
    const petal = document.createElement('i');
    set(petal, {
      x: ((i % 2 ? -1 : 1) * (9 + i * 13 % 46)) + 'cqw',
      height: (99 + (i * 19) % 59) + 'cqw',
      lag: 0.12 + ((i * 7) % 13) * 0.009,
      'lift-off': (35 + (i * 23) % 61) + 'cqw',
      spin: ((i % 2 ? 1 : -1) * (211 + i * 15)) + 'deg',
      size: (9 + i * 2 % 9) + 'px'
    });
    $('.paper-rain').append(petal);
  }

  const items = [...book.querySelectorAll('.chapter:not([hidden]) [data-reveal]')].map(node => ({
    node,
    anchor: node.querySelector('[data-anchor]') || node,
    grid: node.querySelector('.pearl-grid'),
    fan: node.querySelector('.fan'),
    event: node.hasAttribute('data-event'),
    photo: node.classList.contains('print'),
    reply: node.classList.contains('reply-folio'),
    duration: node.querySelector('.pearl-grid') ? 3200 : Math.min(1350, Number(node.dataset.reveal) * 0.36),
    p: -1, goal: 0, seen: 0
  }));

  function render(item, p) {
    if (item.p === p) return;
    item.p = p;
    item.node.style.setProperty('--p', p.toFixed(5));
    const smooth = (a, b) => {
      const v = clamp((p - a) / (b - a));
      return (v * v * (3 - 2 * v)).toFixed(4);
    };
    if (item.event) {
      item.node.toggleAttribute('data-readable', p > 0.35);
      const spread = smooth(0.08, 0.68);
      set(item.node, {
        spread,
        lift: smooth(0.02, 0.58),
        lettering: smooth(0.32, 0.73),
        facts: smooth(0.47, 0.91),
        beads: smooth(0.5, 1)
      });
      item.fan?.drawSpread?.(Number(spread));
    } else if (item.node.classList.contains('letter')) {
      set(item.node, { unwind: smooth(0.02, 0.36), turn: smooth(0.2, 0.87), settle: smooth(0.39, 0.88) });
    } else if (item.photo) {
      set(item.node, { lift: smooth(0.07, 0.89), release: smooth(0, 0.41), caption: smooth(0.61, 1) });
    } else if (item.node.classList.contains('jewellery')) {
      set(item.node, { unroll: smooth(0.03, 0.85), words: smooth(0.52, 0.98) });
    } else if (item.node.classList.contains('route')) {
      set(item.node, { arch: smooth(0.02, 0.75), pin: smooth(0.42, 0.94), words: smooth(0.42, 0.97) });
    } else if (item.node.classList.contains('sign-off')) {
      set(item.node, { tie: smooth(0, 0.71), words: smooth(0.29, 0.96) });
    }
    if (item.grid) item.node.dispatchEvent(new CustomEvent('ink', { detail: p }));
  }
  items.forEach(item => render(item, reduced.matches ? 1 : 0));

  const fraction = (box, h) => clamp((Math.min(box.bottom, h) - Math.max(box.top, 0)) / Math.min(h, box.height || 1));

  function measure() {
    if (!reading) return;
    const h = innerHeight;
    const y = scrollY;
    const focus = document.activeElement;
    // Phase 1: Batch all DOM reads together before mutating styles/attributes
    const chapterData = chapters.map(el => ({
      node: el,
      box: el.getBoundingClientRect(),
      sky: el.querySelector('.atmosphere')
    }));
    const itemData = items.map(item => {
      const box = item.node.getBoundingClientRect();
      const inView = box.top < h && box.bottom > 0;
      if (!inView) return { item, inView: false };
      const anchor = item.anchor === item.node ? box : item.anchor.getBoundingClientRect();
      const month = item.grid ? fraction(item.grid.getBoundingClientRect(), h) : 0;
      return { item, inView: true, box, anchor, month };
    });

    // Phase 2: Apply DOM writes cleanly without interleaving layout reads
    for (const d of itemData) {
      const { item } = d;
      if (!d.inView) {
        item.seen = 0;
        item.focused = false;
        continue;
      }
      const visible = fraction(d.box, h), interest = fraction(d.anchor, h);
      item.seen = visible;
      const active = item.node.contains(focus) && focus.matches(':focus-visible,input,textarea,select');
      const longPage = d.box.height > h * 1.07;
      let enter = longPage ? visible >= 0.42 : visible >= 0.32 && (interest >= 0.45 || (d.anchor.top < 0 && visible >= 0.38));
      if (item.grid) enter = d.month >= 0.72 && interest > 0.75;
      else if (item.event) enter = visible >= 0.14;
      else if (item.reply) enter = (interest > 0.42 || visible > 0.30 || (d.anchor.bottom < 0 && visible > 0.18));
      item.focused = active && visible > 0;
      if (visible && (enter || visible >= 0.22) && !flight) item.goal = 1;
    }
    tools.classList.toggle('down', y > 66);
    const cross = clamp(y / 52).toFixed(2);
    if (stage.style.getPropertyValue('--cross') !== cross) stage.style.setProperty('--cross', cross);
    const past = y > 66;
    if (stage.hasAttribute('data-past') !== past) stage.toggleAttribute('data-past', past);
    for (const { node, box } of chapterData) {
      const visible = box.top < h && box.bottom > 0;
      if (node.hasAttribute('data-inview') !== visible) node.toggleAttribute('data-inview', visible);
    }
    for (const { item } of itemData) {
      const seenFlag = item.seen > 0;
      if (item.node.hasAttribute('data-inview') !== seenFlag) item.node.toggleAttribute('data-inview', seenFlag);
      if (reduced.matches || item.focused) {
        item.goal = 1;
        render(item, 1);
      } else if (!item.seen && item.goal && item.p < 1) {
        render(item, 1);
      }
    }
  }

  let dirty = true, last = 0;
  function step(now) {
    screenFrame = 0;
    if (signal.aborted || !reading || document.hidden || guide.open) return;
    const dt = last ? now - last : 0;
    last = now;
    if (dirty) { measure(); dirty = false; }
    if (reduced.matches) { last = 0; return; }
    let running = false;
    for (const t of items) {
      if (!t.seen) continue;
      if (t.goal && t.p < 1) {
        render(t, clamp(t.p + dt / t.duration));
        running = true;
      }
    }
    if (running) screenFrame = requestAnimationFrame(step);
    else last = 0;
  }

  function update() {
    dirty = true;
    if (!signal.aborted && reading && !document.hidden && !screenFrame && !guide.open) {
      screenFrame = requestAnimationFrame(step);
    }
  }

  const size = new ResizeObserver(update);
  chapters.forEach(chapter => size.observe(chapter));
  window.addEventListener('resize', update, { signal });
  window.addEventListener('scroll', update, { passive: true, signal });
  document.fonts.ready.then(update);
  book.addEventListener('focusin', update);
  book.addEventListener('focusout', update);
  reduced.addEventListener('change', update, { signal });

  function cancelFlight() {
    if (!flight) return;
    cancelAnimationFrame(flight);
    flight = 0;
    update();
  }

  function moveTo(el) {
    cancelFlight();
    const start = scrollY;
    const to = Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, el.getBoundingClientRect().top + start));
    const time = Math.min(1400, 630 + Math.abs(to - start) * 0.135);
    const begin = performance.now();
    const move = now => {
      const t = reduced.matches ? 1 : clamp((now - begin) / time);
      scrollTo(0, start + (to - start) * t * t * (3 - 2 * t));
      if (t < 1) flight = requestAnimationFrame(move);
      else {
        flight = 0;
        el.tabIndex = -1;
        el.focus({ preventScroll: true });
        update();
      }
    };
    flight = requestAnimationFrame(move);
  }

  ['wheel', 'pointerdown', 'touchstart', 'keydown'].forEach(type => window.addEventListener(type, cancelFlight, { passive: true, signal }));
  document.querySelectorAll('#continue:not([hidden]),#guide nav a:not([hidden]),.return-link').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (guide.open) guide.close();
    moveTo($(a.hash));
  }));

  menu.addEventListener('click', () => {
    guide.showModal();
    book.toggleAttribute('data-rest', true);
  });
  guide.addEventListener('click', e => {
    if (e.target !== guide) return;
    const b = guide.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) guide.close();
  });
  guide.addEventListener('close', () => {
    book.toggleAttribute('data-rest', document.hidden);
    last = 0;
    update();
  });
  $('#restart').addEventListener('click', () => {
    guide.close();
    scrollTo(0, 0);
    $('#replay').click();
  });

  // Follow the original invitation audio settings with reliable user-gesture unlock.
  const primarySrc = config.music?.src || 'assets/audio/kesariya.mp3';
  const fallbackSrc = 'assets/dori/rose-jasmine.mp3';
  const startSec = Number(config.music?.startSec) || 0;
  music.preload = 'auto';
  music.src = primarySrc;
  music.volume = config.music?.volume ?? 0.55;
  let audioStarted = false;
  let userPaused = false;

  function syncAudioUI(playing) {
    sound.setAttribute('aria-pressed', String(playing));
    sound.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  }

  function applyStartOffset() {
    if (!startSec || audioStarted) return;
    const seek = () => {
      try {
        if (Number.isFinite(music.duration) && music.duration > startSec) {
          music.currentTime = startSec;
        }
      } catch {}
    };
    if (music.readyState >= 1) seek();
    else music.addEventListener('loadedmetadata', seek, { once: true });
  }

  music.addEventListener('playing', () => {
    $('#audio-note').textContent = '';
    syncAudioUI(true);
  }, { signal });
  music.addEventListener('pause', () => syncAudioUI(false), { signal });
  music.addEventListener('error', () => {
    if (!music.src.endsWith(fallbackSrc)) {
      music.src = fallbackSrc;
      music.load();
      if (audioStarted && !userPaused) music.play().catch(() => {});
    } else {
      $('#audio-note').textContent = 'Music is unavailable.';
    }
  }, { signal });

  function playMusic() {
    userPaused = false;
    applyStartOffset();
    audioStarted = true;
    const attempt = music.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        $('#audio-note').textContent = 'Tap the music button to play.';
      });
    }
  }

  if (!params.has('silentPreview')) {
    const startFromGesture = () => { if (!audioStarted && !userPaused) playMusic(); };
    stage.addEventListener('dori-open', startFromGesture, { signal });
    document.getElementById('pull')?.addEventListener('click', startFromGesture, { signal });
    document.getElementById('skip')?.addEventListener('click', startFromGesture, { signal });
    sound.addEventListener('click', () => {
      if (music.paused) {
        playMusic();
      } else {
        userPaused = true;
        music.pause();
      }
    }, { signal });
  }

  document.addEventListener('visibilitychange', () => {
    book.toggleAttribute('data-rest', document.hidden || guide.open);
    if (document.hidden) {
      cancelAnimationFrame(screenFrame);
      screenFrame = last = 0;
    } else {
      update();
    }
  }, { signal });

  let warmed = false;
  function warmImages() {
    if (warmed || signal.aborted) return;
    warmed = true;
    const imgs = [...book.querySelectorAll('img')];
    let idx = 0;
    const stepImg = () => {
      if (signal.aborted || idx >= imgs.length) return;
      const img = imgs[idx++];
      img.loading = 'eager';
      img.decode().catch(() => {}).finally(() => {
        if (typeof requestIdleCallback === 'function') requestIdleCallback(stepImg, { timeout: 500 });
        else setTimeout(stepImg, 50);
      });
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(stepImg, { timeout: 600 });
    else setTimeout(stepImg, 120);
  }
  setTimeout(warmImages, 1500);

  function scene() {
    const open = stage.dataset.scene === 'open';
    if (open === reading) return;
    reading = open;
    document.documentElement.classList.toggle('reading', open);
    tools.hidden = !open;
    book.inert = !open;
    if (open) {
      last = 0;
      warmImages();
    }
    if (!open) {
      cancelAnimationFrame(screenFrame);
      screenFrame = last = 0;
      for (const chapter of chapters) chapter.removeAttribute('data-inview');
      stage.removeAttribute('data-past');
      stage.style.removeProperty('--cross');
      tools.classList.remove('down');
      cancelFlight();
      scrollTo(0, 0);
      items.forEach(t => {
        t.node.removeAttribute('data-inview');
        t.goal = 0;
        render(t, reduced.matches ? 1 : 0);
      });
    }
    update();
  }

  book.inert = true;
  const observeScene = new MutationObserver(scene);
  observeScene.observe(stage, { attributes: true, attributeFilter: ['data-scene'] });
  scene();

  signal.addEventListener('abort', () => {
    headingObserver.disconnect();
    observeScene.disconnect();
    size.disconnect();
    cancelAnimationFrame(screenFrame);
    cancelAnimationFrame(flight);
    music.pause();
    if (guide.open) guide.close();
  }, { once: true });

  return {
    visit(target, node) {
      if (guide.open) guide.close();
      cancelFlight();
      scene();
      for (const item of items) {
        if (target.contains(item.node) || item.node.contains(target)) {
          item.goal = 1;
          render(item, 1);
        }
      }
      const destination = node && node.closest('.chapter') && node.getClientRects().length ? node : target;
      destination.scrollIntoView({ block: destination === target ? 'start' : 'center', behavior: 'instant' });
      update();
    }
  };
};
