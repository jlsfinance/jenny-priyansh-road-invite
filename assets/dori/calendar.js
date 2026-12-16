window.doriCalendar = function (date, couple, venue, { signal }) {
  if (!date) return;
  const { formatDay } = window.DoriModel;
  const first = new Date(date.slice(0, 8) + '01T12:00:00Z');
  const target = Number(date.slice(-2));
  const extraDays = Array.isArray(couple.highlightDays) ? couple.highlightDays : [];
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const days = last.getUTCDate();
  const offset = first.getUTCDay();
  const month = formatDay(date, { month: 'long' });
  const year = date.slice(0, 4);
  const section = document.getElementById('date');
  const table = section.querySelector('table');
  const body = table.tBodies[0];
  body.replaceChildren();
  section.querySelector('.pearl-month h3').textContent = month;
  section.querySelector('.pearl-month span').textContent = year;
  table.setAttribute('aria-label', month + ' ' + year);

  const chosen = section.querySelector('.pearl-chosen time');
  chosen.dateTime = date;
  chosen.textContent = couple.calendarCaption || formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' });



  for (let i = 0; i < Math.ceil((days + offset) / 7) * 7; i++) {
    const row = i % 7 === 0 ? body.insertRow() : body.rows[body.rows.length - 1];
    const cell = row.insertCell(), day = i - offset + 1;
    if (day < 1 || day > days) continue;
    cell.textContent = day;
    if (day === target) {
      row.dataset.anchor = '';
      cell.setAttribute('aria-label', day + ', wedding day');
      cell.append(document.getElementById('date-marker').content.cloneNode(true));
    } else if (extraDays.includes(day)) {
      cell.classList.add('wedding-day-2');
      cell.setAttribute('aria-label', day + ', celebration day');
    }
  }

  window.doriDownload(section.querySelector('.pearl-save'), {
    id: 'wedding',
    name: couple.ceremony || 'Wedding Celebrations',
    date: couple.startDate || date,
    endDate: couple.endDate,
    time: couple.time,
    allDay: Boolean(couple.endDate),
    venue: venue.name,
    address: venue.address,
    mapsLink: venue.mapsLink
  }, couple);

  const folio = document.querySelector('#date .pearl-folio');
  if (!folio) return;
  const heart = folio.querySelector('.pearl-mark');
  const cells = Array.from(folio.querySelectorAll('td')).filter(cell => cell.textContent.trim());
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const path = [1, 4, 6, 12, 18, 16, 23, 26, days, target].map((day, i) =>
    i < 9 && day === target ? (day === days ? day - 1 : day + 1) : day);
  const stops = [0, 0.076, 0.172, 0.256, 0.367, 0.467, 0.559, 0.651, 0.75, 1];
  let points = [], position = 0;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = t => t * t * (3 - 2 * t);

  function draw() {
    const p = reduced.matches ? 1 : position;
    const t = clamp((p - 0.211) / 0.762);
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1]) i++;
    const u = (t - stops[i]) / (stops[i + 1] - stops[i]);
    const s = ease(u);
    const [x, y] = points[i], [xx, yy] = points[i + 1];
    const curve = -Math.sin(Math.PI * u) * Math.abs(xx - x) * 0.066;
    heart.style.transform = 'translate(' + (x + (xx - x) * s) + 'px,' + (y + (yy - y) * s + curve) + 'px)';
    heart.style.opacity = clamp((p - 0.183) * 31);
    folio.classList.toggle('pearl-land', t >= 1);
    folio.style.setProperty('--phase', ease(clamp(p / 0.23)));
    folio.style.setProperty('--finish', ease(clamp((p - 0.923) / 0.077)));
  }

  function measure() {
    const centre = day => {
      const box = cells[day - 1].getBoundingClientRect();
      return [box.left + box.width * 0.5, box.top + box.height * 0.5];
    };
    const [x0, y0] = centre(target);
    points = path.map(day => {
      const [x, y] = centre(day);
      return [x - x0, y - y0];
    });
    draw();
  }

  folio.addEventListener('ink', e => {
    position = clamp(e.detail);
    draw();
  });
  reduced.addEventListener('change', draw, { signal });
  const observer = new ResizeObserver(measure);
  observer.observe(folio.querySelector('.pearl-grid'));
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  document.fonts.ready.then(() => { if (!signal.aborted) measure(); });
  measure();
  folio.classList.add('pearl-active');
};
