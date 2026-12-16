(function () {
  'use strict';

  const safeUrl = raw => {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    try {
      const url = new URL(raw, location.href);
      return ['http:', 'https:', 'tel:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  };

  const validDay = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const validTime = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

  const formatDay = (day, opts) => {
    if (!validDay(day)) return '';
    const d = new Date(day + 'T12:00:00Z');
    return new Intl.DateTimeFormat('en-IN', { ...opts, timeZone: 'UTC' }).format(d);
  };

  const dateTime = (day, time, tzOffset = '+05:30') => {
    if (!validDay(day)) return null;
    const t = validTime(time) ? time : '12:00';
    const parsed = new Date(`${day}T${t}:00${tzOffset}`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  window.DoriModel = { safeUrl, validDay, validTime, formatDay, dateTime };

  function splitLineage(lineage, prefixRegex) {
    const clean = String(lineage || '').replace(prefixRegex, '').trim();
    return clean.replace(/\s+and\s+/i, ' & ');
  }

  function mapEvents(cfg) {
    const welcome = cfg.timeline?.events?.[0];
    const cards = cfg.functions?.cards || [];
    const list = [];

    const parseCardDate = d => {
      if (/15\s+Feb/i.test(d)) return '2027-02-15';
      if (/16\s+Feb/i.test(d)) return '2027-02-16';
      if (/17\s+Feb/i.test(d)) return '2027-02-17';
      return '2027-02-15';
    };

    const parseCardTime = t => {
      const m = String(t || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (!m) return '12:00';
      let hr = Number(m[1]);
      const min = m[2];
      const ap = m[3].toUpperCase();
      if (ap === 'PM' && hr < 12) hr += 12;
      if (ap === 'AM' && hr === 12) hr = 0;
      return String(hr).padStart(2, '0') + ':' + min;
    };

    const themeMap = {
      'theme-welcome': { artwork: 'pheras', icon: 'welcome' },
      'theme-vinayak': { artwork: 'haldi', icon: 'haldi' },
      'theme-carniwal': { artwork: 'mehendi', icon: 'mehendi' },
      'theme-dj': { artwork: 'sangeet', icon: 'sangeet' },
      'theme-mandhetani': { artwork: 'mehendi', icon: 'mehendi' },
      'theme-baraat': { artwork: 'haldi', icon: 'baraat' },
      'theme-jaimala': { artwork: 'sangeet', icon: 'jaimala' },
      'theme-reception': { artwork: 'sangeet', icon: 'reception' },
      'theme-phere': { artwork: 'pheras', icon: 'pheras' },
      'theme-farewell': { artwork: 'pheras', icon: 'welcome' }
    };

    if (welcome) {
      const timePart = (welcome.dateTime || '').split('|')[1]?.trim() || '06:00 AM onwards';
      list.push({
        id: 'welcome',
        name: welcome.title,
        date: '2027-02-15',
        time: '06:00',
        timeWording: timePart.toLowerCase(),
        venue: welcome.venue || cfg.venue?.title || '',
        desc: 'Warm welcome & hospitality at the resort',
        ...themeMap['theme-welcome']
      });
    }

    cards.forEach((card, i) => {
      const mapping = themeMap[card.theme] || { artwork: ['mehendi', 'sangeet', 'haldi', 'pheras'][i % 4] };
      list.push({
        id: card.id || card.theme?.replace(/^theme-/, '') || 'event-' + i,
        name: card.title,
        date: parseCardDate(card.date),
        time: parseCardTime(card.time),
        timeWording: String(card.time || '').toLowerCase(),
        venue: card.venue || cfg.venue?.title || '',
        desc: card.subtitle || '',
        dress: card.attire || '',
        ...mapping
      });
    });

    return list;
  }

  function buildConfig(cfg, params) {
    const guestParam = params.get('guest') || new URLSearchParams(location.hash.slice(1)).get('guest');
    const brideName = cfg.groom?.firstName || 'Jenny';
    const groomName = cfg.bride?.firstName || 'Priyansh';

    const captions = [
      'Beneath the sunlit trees',
      'Laughter & pink blooms',
      'Quiet afternoons together',
      'Evening lights & warm smiles',
      'Hand in hand in the woods'
    ];

    return {
      couple: {
        bride: brideName,
        groom: groomName,
        date: '2027-02-16',
        startDate: '2027-02-15',
        endDate: '2027-02-18',
        highlightDays: [15],
        displayDates: '15 & 16 February 2027',
        calendarCaption: '15 & 16 February · Wedding Celebrations',
        ceremony: 'Wedding Celebrations',
        time: '06:00',
        timezone: '+05:30'
      },
      invite: {
        invocation: cfg.auspiciousMantra || '|| श्री गणेशाय नमः ||',
        coverLabel: 'शुभ विवाह',
        greeting: guestParam ? `Dear ${guestParam.slice(0, 80)},` : 'Dear family and friends,',
        text: `The Rathi and Kela families cordially invite you to grace the wedding celebrations in Sadadi, and to bless the couple as they begin their journey of togetherness.`,
        brideSurname: 'Rathi',
        brideKinship: 'Daughter of',
        brideFamily: splitLineage(cfg.groom?.lineage, /^D\/o\s*/i),
        groomSurname: 'Kela',
        groomKinship: 'Son of',
        groomFamily: splitLineage(cfg.bride?.lineage, /^S\/o\s*/i),
        signoff: 'With love,',
        note: 'Both our families'
      },
      events: mapEvents(cfg),
      photos: (cfg.gallery?.images || []).map((img, i) => ({
        src: img.src,
        label: img.alt,
        caption: captions[i] || img.alt
      })),
      details: {
        dayLabel: 'Weather',
        dayNote: cfg.venue?.weatherText || 'February evenings in the Aravalli hills are pleasantly cool. Carry a light shawl or jacket.',
        eveningLabel: 'Travel',
        eveningNote: [cfg.venue?.airportText, cfg.venue?.railText].filter(Boolean).join('\n'),
        color1: '#fff0da',
        color2: '#eeb8ac',
        color3: '#c8adda',
        color4: '#ba8b46',
        color5: '#852a57'
      },
      venue: {
        heading: 'Meet us at',
        city: cfg.venue?.title || 'Arawali Ananta',
        name: cfg.venue?.title || 'Arawali Ananta',
        address: cfg.venue?.fullAddress || '',
        note: cfg.venue?.quote || 'Pack your bags and join us for the celebration',
        mapsLink: cfg.venue?.mapsDirectionsUrl || '',
        contacts: cfg.venue?.contacts || []
      },
      rsvp: {
        heading: 'Your reply',
        subtext: '',
        deadline: '2027-01-31',
        whatsappNumber: cfg.rsvp?.whatsappNumber || '+919413821007'
      },
      closing: {
        line: 'See you in Sadadi.'
      },
      music: {
        src: cfg.media?.bgMusicSrc || 'assets/audio/kesariya.mp3',
        startSec: cfg.media?.bgMusicStartSec || 0,
        volume: cfg.media?.bgMusicVolume ?? 0.45
      }
    };
  }

  function renderContent(config, context) {
    const { couple, invite, details, venue, closing } = config;
    const { safeUrl } = window.DoriModel;
    const $ = (s, r = document) => r.querySelector(s);
    const all = (s, r = document) => [...r.querySelectorAll(s)];

    function write(node, value = '') {
      if (!node) return;
      node.textContent = value;
      node.hidden = !value;
      node.classList.toggle('multi-line', value.includes('\n'));
    }

    const names = [couple.bride, couple.groom].filter(Boolean);
    const title = names.join(' & ') || 'Jenny & Priyansh';
    document.title = `${title} · 15–16 February 2027`;
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.content = window.WEDDING_CONFIG?.metaDescription || `Wedding invitation · ${title}`;

    all('#chapters [data-bride],#guide [data-bride]').forEach(el => write(el, couple.bride));
    all('#chapters [data-groom],#guide [data-groom]').forEach(el => write(el, couple.groom));
    all('#chapters [data-and],#guide [data-and]').forEach(el => write(el, names.length === 2 ? '&' : ''));

    write($('.dear'), invite.greeting);
    write($('.personal'), invite.text);
    write($('.with-love'), invite.signoff);
    write($('.signature'), invite.note);

    all('.two-families > div').forEach((block, i) => {
      const person = i ? 'groom' : 'bride';
      write($('h3 span', block), invite[person + 'Surname']);
      const parents = invite[person + 'Family'];
      write($(':scope > span', block), parents ? invite[person + 'Kinship'] : '');
      write($('p', block), parents);
    });
    $('.two-families i').hidden = names.length !== 2;

    for (const [i, period] of ['day', 'evening'].entries()) {
      const column = $('.wardrobe').children[i];
      write($('h3', column), details[period + 'Label']);
      write($('p', column), details[period + 'Note']);
      column.hidden = !details[period + 'Note'];
    }
    all('.samples b').forEach((fabric, i) => {
      const color = details['color' + (i + 1)];
      if (/^#[0-9a-f]{6}$/i.test(color)) fabric.style.setProperty('--swatch', color);
    });

    write($('#venue [data-lead]'), venue.heading);
    write($('#venue h2 em'), venue.city);
    write($('.arrive h3'), venue.name);
    write($('.arrive address'), venue.address);
    write($('.arrive p'), venue.note);
    const directions = safeUrl(venue.mapsLink);
    $('.map-link').hidden = !directions;
    if (directions) $('.map-link').href = directions;

    const desks = $('.help-desks');
    if (desks && venue.contacts.length) {
      desks.replaceChildren();
      const label = document.createElement('small');
      label.textContent = window.WEDDING_CONFIG?.venue?.helpTitle || 'For Any Help';
      desks.append(label);
      for (const contact of venue.contacts) {
        const a = document.createElement('a');
        a.href = contact.href;
        a.textContent = `${contact.name} · ${contact.label.replace('INDIA ', '')}`;
        desks.append(a);
      }
    }

    write($('.sign-off p'), closing.line);

    const album = $('#keepsakes');
    config.photos.forEach((photo, i) => {
      const figure = document.createElement('figure');
      const side = i % 2;
      figure.className = side ? 'print right' : 'print';
      figure.dataset.reveal = side ? '3750' : '3560';
      figure.dataset.photoIndex = i;

      const mount = document.createElement('div');
      mount.className = 'mount';
      mount.dataset.anchor = '';

      const print = document.createElement('img');
      print.decoding = 'async';
      print.loading = 'lazy';
      print.alt = photo.label || photo.caption || 'Couple photograph ' + (i + 1);
      print.src = photo.src;
      mount.append(print);

      for (const material of ['voile', 'cord']) {
        const paper = document.createElement('i');
        paper.className = material;
        paper.setAttribute('aria-hidden', 'true');
        mount.append(paper);
      }

      const caption = document.createElement('figcaption');
      write(caption, photo.caption);
      figure.append(mount, caption);
      album.append(figure);
    });

    window.doriProgramme(config.events, couple, venue);
    window.doriReply(config, context);
    window.doriCalendar(couple.date, couple, venue, context);
  }

  function mount() {
    const params = new URLSearchParams(location.search);
    const controller = new AbortController();
    const context = {
      signal: controller.signal,
      params,
      enabled: () => true
    };
    const config = buildConfig(window.WEDDING_CONFIG || {}, params);
    renderContent(config, context);
    const stage = window.startDori(config, context);
    Promise.resolve(stage.ready).then(() => {
      document.documentElement.dataset.invitationReady = 'dori';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
