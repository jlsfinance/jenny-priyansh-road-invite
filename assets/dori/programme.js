(() => {
  'use strict';

  function node(tag, text = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }

  function displayTime(time) {
    if (!window.DoriModel.validTime(time)) return '';
    const [hours, minutes] = time.split(':');
    return (Number(hours) % 12 || 12) + ':' + minutes + (Number(hours) < 12 ? ' AM' : ' PM');
  }

  const timestamp = date => date.toISOString().split('.')[0].replace(/[-:]/g, '') + 'Z';
  const escapeText = value => value.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[,;]/g, '\\$&');

  function fold(line) {
    let bytes = 0, result = '';
    for (const character of line) {
      const code = character.codePointAt(0);
      const width = code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
      if (bytes + width > 75) {
        result += '\r\n ';
        bytes = 1;
      }
      result += character;
      bytes += width;
    }
    return result;
  }

  function calendarData(event, couple) {
    const names = [couple.bride, couple.groom].filter(Boolean).join(' and ');
    const title = [names, event.name].filter(Boolean).join(' - ');
    const address = [event.venue, event.address].filter(Boolean).join(', ');
    const description = [event.desc, event.dress, event.mapsLink].filter(Boolean).join('\n');
    const uid = [names.toLowerCase().replace(/\s+/g, '-'), event.id, event.date].join('-');
    let dtStartLine, dtEndLine;
    if (event.allDay && event.endDate) {
      dtStartLine = 'DTSTART;VALUE=DATE:' + event.date.replace(/-/g, '');
      dtEndLine = 'DTEND;VALUE=DATE:' + event.endDate.replace(/-/g, '');
    } else {
      const start = window.DoriModel.dateTime(event.date, event.time, couple.timezone);
      if (!start) return null;
      const requested = Number(event.durationMinutes);
      const minutes = Number.isInteger(requested) && requested > 0 && requested <= 1440 ? requested : 150;
      const end = new Date(start.getTime() + minutes * 60000);
      dtStartLine = 'DTSTART:' + timestamp(start);
      dtEndLine = 'DTEND:' + timestamp(end);
    }
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jenny and Priyansh//Dori//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT', 'UID:' + escapeText(uid) + '@jenny-priyansh.invite',
      'DTSTAMP:' + timestamp(new Date()), dtStartLine, dtEndLine,
      'SUMMARY:' + escapeText(title), 'LOCATION:' + escapeText(address), 'DESCRIPTION:' + escapeText(description),
      'END:VEVENT', 'END:VCALENDAR', ''
    ];
    const body = lines.map(fold).join('\r\n');
    const encoded = new URLSearchParams([['', body]]).toString().slice(1).replace(/\+/g, '%20');
    return {
      href: 'data:text/calendar;charset=utf-8,' + encoded,
      filename: (title.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 64) || 'Wedding') + '.ics'
    };
  }

  function download(link, data) {
    link.hidden = !data;
    if (data) {
      link.href = data.href;
      link.download = data.filename;
    } else {
      link.removeAttribute('href');
      link.removeAttribute('download');
    }
  }

  function bindEvent(element, field, event, index, text) {
    if (text !== undefined) {
      element.textContent = text;
      element.hidden = !text;
    }
    element.dataset.eaEventIndex = String(index);
    element.dataset.eaEventField = field;
    element.dataset.eaEventKey = event.id;
    if (field === 'name') {
      element.dataset.eaEventId = event.id;
      element.dataset.eaEventName = String(index);
    }
    return element;
  }

  window.doriDownload = (link, event, couple) => download(link, calendarData(event, couple));

  const themes = ['mehendi', 'sangeet', 'haldi', 'pheras'];
  const duration = { mehendi: 3920, sangeet: 4100, haldi: 3850, pheras: 4260 };
  const palettes = {
    mehendi: { satin: '#538478', tint: '#c0dbba', edge: '#123d36' },
    sangeet: { satin: '#806294', tint: '#e6b7dd', edge: '#4f2757' },
    haldi: { satin: '#ce8331', tint: '#ffdf80', edge: '#904524' },
    pheras: { satin: '#7b4763', tint: '#f0acc0', edge: '#672342' },
    welcome:    { satin: '#149fbe', tint: '#a3f5ff', edge: '#065776', ink: '#0a6078' },
    vinayak:    { satin: '#ef7620', tint: '#ffda94', edge: '#a6350d', ink: '#9c380d' },
    carniwal:   { satin: '#ffda08', tint: '#fffba1', edge: '#d59800', ink: '#855300' },
    dj:         { satin: '#8751d0', tint: '#e5c3ff', edge: '#471578', ink: '#632794' },
    mandhetani: { satin: '#149964', tint: '#adf4c1', edge: '#01492d', ink: '#106044' },
    baraat:     { satin: '#da2637', tint: '#ffac95', edge: '#840e20', ink: '#9b1427' },
    jaimala:    { satin: '#ea4b9f', tint: '#ffd2ea', edge: '#a41964', ink: '#a71a63' },
    reception:  { satin: '#3255c9', tint: '#acccff', edge: '#112562', ink: '#263f8b' },
    phere:      { satin: '#8e2049', tint: '#f9a4bc', edge: '#440d2d', ink: '#78173d' },
    farewell:   { satin: '#bf915c', tint: '#fff0d0', edge: '#74431e', ink: '#724427' }
  };

  const engravings = {
    mehendi: 'M0 19C-18 18-20 1-10-7Q3-18 16-15Q7-11 7-5C7 0 16 4 12 12Q8 19 0 19ZM1 12C-11 12-10-4-1-1C6 1 4 9 0 7Q-3 6-1 3M-14-9L-17-14M-8-14L-9-19M-2-17V-21M15-5Q21-3 18 2Q13 0 15-5Z',
    sangeet: 'M-20 8Q-15 7-17-4Q-17-13-10-13Q-3-13-3-4Q-5 7 0 8ZM0 8Q5 7 3-4Q3-13 10-13Q17-13 17-4Q15 7 20 8ZM-13 9Q-10 17-7 9M7 9Q10 17 13 9M-16 4H-4M4 4H16M-10-13Q-10-20 0-20Q10-20 10-13M0-18V-11M-3 15L0 20L3 15',
    haldi: 'M0-7C-13-23 13-23 0-7C3-27 22-11 5-5C23-13 23 13 7 0C27 3 11 22 5 5C13 23-13 23 0 7C-3 27-22 11-5 5C-23 13-23-13-7 0C-27-3-11-22-5-5ZM-4 0A4 4 0 1 1 4 0A4 4 0 1 1-4 0Z',
    pheras: 'M-6 5C-17-3-4-9-7-21C6-17 8-7 5-4Q11-6 11-12Q18 1 7 5ZM-1 5Q-5 2 0-5Q6 3 2 5M-17 6H17V10H-17ZM-13 11L-8 19H8L13 11M-13 19H13M-13-14L-17-17M8-18L12-22',
    welcome: 'M-16 14H16V18H-16ZM-12 14V-2C-12-11-6-15 0-19C6-15 12-11 12-2V14M-5 14V4C-5 0-3-3 0-5C3-3 5 0 5 4V14M0-21V-17',
    baraat: 'M-18 6Q-8 4-2-4L14-14L17-8L1 2Q-6 10-16 12ZM8-10L16-2M-12 9L-15 17M-4 6L-2 16M15-16Q20-12 19-6',
    reception: 'M-12 14H-2M2 14H12M-7 14V3M7 14V3M-12-12H-2L-4 0Q-7 4-10 0ZM2-12H12L10 0Q7 4 4 0ZM0-18L1.5-15L5-14L1.5-13L0-10L-1.5-13L-5-14L-1.5-15Z',
    jaimala: 'M-14-10C-14 6-6 15 0 18C6 15 14 6 14-10M-9-13C-9 2-3 10 0 12C3 10 9 2 9-13M-14-10A3 3 0 1 1-14-16A3 3 0 1 1-14-10M14-10A3 3 0 1 1 14-16A3 3 0 1 1 14-10M0 18A3 3 0 1 1 0 12A3 3 0 1 1 0 18'
  };

  // Pre-bake 2 pleat sprites (even/odd jewel heights) per theme once at startup for 60fps canvas rendering.
  const spriteCache = new Map();
  function getSprites(theme) {
    if (spriteCache.has(theme)) return spriteCache.get(theme);
    const pal = palettes[theme] || palettes.pheras;
    const w = 44, h = 260;
    const makeOne = even => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g.save();
      g.beginPath();
      g.moveTo(0, h * 0.04);
      g.lineTo(w * 0.08, h * 0.014);
      g.lineTo(w * 0.5, 0);
      g.lineTo(w * 0.9, h * 0.014);
      g.lineTo(w, h * 0.04);
      g.lineTo(w * 0.52, h);
      g.lineTo(w * 0.47, h);
      g.closePath();
      g.clip();

      const grad = g.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#ffdf9c');
      grad.addColorStop(0.1, pal.tint);
      grad.addColorStop(0.46, pal.satin);
      grad.addColorStop(0.53, pal.edge);
      grad.addColorStop(0.85, pal.satin);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      // Gold decorative bands inside the silk body (2% to 77% height)
      const top = h * 0.02, bodyH = h * 0.75;
      for (const [y0, y1, col] of [
        [0.004, 0.011, '#ffffc9'],
        [0.04, 0.05, '#ffe298'],
        [0.11, 0.118, '#fff0b4'],
        [0.78, 0.79, '#ffe59b']
      ]) {
        g.fillStyle = col;
        g.fillRect(0, top + bodyH * y0, w, Math.max(1, bodyH * (y1 - y0)));
      }
      // Top pearl dot + center filigree oval
      g.fillStyle = '#fffedb';
      g.beginPath();
      g.arc(w * 0.5, top + bodyH * 0.08, 2.2, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = '#fbd795';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(w * 0.5, top + bodyH * 0.49, w * 0.12, bodyH * 0.14, 0, 0, Math.PI * 2);
      g.stroke();

      // Gold wooden rib at bottom 28%
      const stick = g.createLinearGradient(w * 0.41, 0, w * 0.59, 0);
      stick.addColorStop(0, '#fff4c8');
      stick.addColorStop(1, '#b57235');
      g.fillStyle = stick;
      g.fillRect(w * 0.41, h * 0.72, w * 0.18, h * 0.28);

      // Diamond motif
      const dy = h * (even ? 0.27 : 0.19);
      g.save();
      g.translate(w * 0.5, dy);
      g.rotate(-Math.PI / 4);
      g.fillStyle = even ? '#fff1bc' : '#cb842f';
      g.strokeStyle = '#ffe59f';
      g.lineWidth = 1.2;
      g.beginPath();
      g.roundRect(-6.5, -6.5, 13, 13, [6, 0, 6, 0]);
      g.fill();
      g.stroke();
      g.restore();

      g.restore();
      return c;
    };
    const pair = [makeOne(false), makeOne(true)];
    spriteCache.set(theme, pair);
    return pair;
  }

  function fan(artTheme, iconKey, paletteKey) {
    const fanEl = node('div');
    fanEl.className = 'fan';
    fanEl.setAttribute('aria-hidden', 'true');

    const canvas = document.createElement('canvas');
    canvas.className = 'fan-canvas';
    canvas.width = 520;
    canvas.height = 260;
    const ctx = canvas.getContext('2d');
    const sprites = getSprites(paletteKey);
    let lastSpread = -1;

    fanEl.drawSpread = spread => {
      const s = Math.round(spread * 1000) / 1000;
      if (s === lastSpread || !ctx) return;
      lastSpread = s;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      const pw = W * (5.98 / 72), ph = H;
      const open = 0.072 + 0.928 * s;
      ctx.save();
      ctx.translate(W * 0.5, H);
      for (let idx = 0, n = -10; n <= 10; n++, idx++) {
        ctx.save();
        ctx.rotate((open * n * 7.9 * Math.PI) / 180);
        ctx.drawImage(sprites[idx % 2], -pw * 0.5, -ph, pw, ph);
        ctx.restore();
      }
      ctx.restore();
    };
    fanEl.drawSpread(0);

    const pivot = node('div');
    pivot.className = 'pivot';
    const dPath = engravings[iconKey] || engravings[artTheme];
    pivot.innerHTML = '<svg class="emblem" viewBox="-26 -26 52 52" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' + dPath + '"/></svg>';
    fanEl.append(canvas, pivot);
    return fanEl;
  }

  window.doriProgramme = (events, couple, venue) => {
    const { safeUrl, formatDay } = window.DoriModel;
    const programme = document.getElementById('celebrations');
    events.forEach((event, index) => {
      if (!event.name) return;
      const bind = (tag, key, text) => bindEvent(node(tag), key, event, index, text);
      const art = themes.includes(event.artwork) ? event.artwork : themes[index % 4];
      const iconKey = event.icon || art;
      const sheet = node('article');
      sheet.className = 'occasion';
      sheet.dataset.event = art;
      const paletteKey = Object.hasOwn(palettes, event.id) ? event.id : art;
      const palette = palettes[paletteKey];
      for (const key of ['satin', 'tint', 'edge']) {
        sheet.style.setProperty('--' + key, palette[key]);
      }
      if (palette.ink) sheet.style.setProperty('--silk-color', palette.ink);
      sheet.dataset.reveal = duration[art];

      const body = node('div');
      body.className = 'occasion-copy';
      const name = bind('h3', 'name', event.name);
      name.id = 'occasion-' + index;
      sheet.setAttribute('aria-labelledby', name.id);

      const info = node('div');
      info.className = 'occasion-where';
      info.dataset.anchor = '';

      const stamp = node('time');
      const date = bind('span', 'date', formatDay(event.date, { weekday: 'short', day: 'numeric', month: 'long' }));
      const hour = bind('span', 'time', event.timeWording || displayTime(event.time).toLowerCase());
      if (event.date) stamp.dateTime = event.date + (event.time ? 'T' + event.time : '');
      stamp.hidden = date.hidden && hour.hidden;
      stamp.append(date);
      if (!date.hidden && !hour.hidden) stamp.append(node('i'));
      stamp.append(hour);

      const desc = bind('p', 'description', event.desc);
      desc.className = 'celebration-dinner';
      const dress = bind('p', 'dress', event.dress);
      const address = bind('p', 'address', event.address);
      address.className = 'celebration-address';

      const map = bind('a', 'mapLabel', 'Directions');
      const href = safeUrl(event.mapsLink);
      map.hidden = !href;
      if (href) {
        map.href = href;
        map.target = '_blank';
        map.rel = 'noopener noreferrer';
      }

      const save = bind('a', 'calendarLabel', 'Add to calendar');
      save.setAttribute('aria-label', 'Add ' + event.name + ' to calendar');
      download(save, calendarData({
        ...event,
        venue: event.venue || venue.name,
        address: event.address || (!event.venue ? venue.address : '')
      }, couple));

      info.append(stamp, bind('p', 'venue', event.venue), address, desc, dress, map, save);
      body.append(name, info);

      const strand = node('div');
      strand.className = 'strand';
      strand.setAttribute('aria-hidden', 'true');
      strand.innerHTML = '<svg viewBox="0 0 220 28" width="220" height="28"><path id="st-' + index + '" d="M4 2 Q110 38 216 2" fill="none"/><use href="#st-' + index + '" stroke="#c18c55" stroke-width="5.2" stroke-linecap="round" stroke-dasharray=".1 9" fill="none"/><use href="#st-' + index + '" stroke="#ffffe5" stroke-width="3.6" stroke-linecap="round" stroke-dasharray=".1 9" fill="none" transform="translate(0 -1)"/></svg><i></i>';

      sheet.append(fan(art, iconKey, paletteKey), body, strand);
      programme.append(sheet);
    });
  };
})();
