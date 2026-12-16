import { DAY, Department, drawPatients, mean, simulate, workload } from '../src/engine.js';
import { bedsFor, department } from '../src/model.js';
import { COPY } from './copy.js';

const [curves, study] = await Promise.all(['../data/curves.json', '../results/study.json']
  .map((u) => fetch(new URL(u, import.meta.url)).then((r) => r.json())));

const COLOURS = ['#0e3d7e', '#1757ac', '#257de0', '#519ced', '#84b9f3'];
const TIMETABLES = ['flat', 'three_shifts', 'follow_arrivals', 'follow_workload', 'optimised'];
// Inside another page the demo follows that page's language; alone it reads ?lang=.
const host = window.frameElement?.ownerDocument.documentElement;
const language = () => {
  const code = (host ? host.lang : new URLSearchParams(location.search).get('lang') || 'en').slice(0, 2);
  return COPY[code] ? code : 'en';
};
let t = COPY[language()];
const $ = (id) => document.getElementById(id);
const svg = (tag, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};
const FIRST = 7 * DAY + 10 * 60; // a week of warm-up, then open at 10:00
const DAYS = 37, COLS = 12, SLOTS = 48, SEATS = 48;
let perDay = study.setup.patients_per_day, now = FIRST, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let patients = [], longRun = [];

class Room {
  constructor(choice, side) {
    this.choice = choice; this.side = side;
    this.el = document.createElement('article');
    this.el.className = 'room';
    const select = this.select = document.createElement('select');
    for (const k of TIMETABLES) select.add(new Option(t[k], k, false, k === choice));
    select.onchange = () => { this.choice = select.value; restart(); };
    this.el.append(select);
    this.seats = this.grid('waitingRoom', SEATS, 24, 'circle');
    this.beds = this.grid('beds', SLOTS, COLS, 'rect');
    const stats = document.createElement('div');
    stats.className = 'stats';
    this.stat = ['now', 'soFar', 'longRun'].map((key) => {
      const d = document.createElement('div'); d.className = 'stat';
      const b = document.createElement('b'), label = document.createElement('span');
      label.dataset.t = key; d.append(b, label); stats.append(d); return b;
    });
    this.el.append(stats);
    $('rooms').append(this.el);
  }

  grid(title, count, cols, shape) {
    const h = document.createElement('h3'); h.dataset.t = title;
    const cell = 480 / cols, rows = Math.ceil(count / cols), s = svg('svg', { viewBox: `0 0 480 ${rows * cell}`, 'aria-hidden': 'true' });
    const items = Array.from({ length: count }, (_, i) => {
      const x = (i % cols) * cell, y = Math.floor(i / cols) * cell;
      const el = shape === 'circle' ? svg('circle', { cx: x + cell / 2, cy: y + cell / 2, r: cell * 0.38 })
        : svg('rect', { x: x + 3, y: y + 3, width: cell - 6, height: cell - 6, rx: 7 });
      s.append(el); return el;
    });
    this.el.append(h, s);
    return items;
  }

  reset() {
    this.people = patients.map((p) => ({ ...p }));
    this.timetable = study.timetables[this.choice];
    this.dept = new Department(this.people, bedsFor(this.timetable.starts)).run(now);
    this.slots = new Array(SLOTS).fill(null);
    const runs = longRun.map((p) => simulate(p, bedsFor(this.timetable.starts), { days: 37 }));
    this.stat[2].textContent = minutes(mean(runs.map((r) => mean(r.waits))));
    this.draw();
  }

  draw() {
    const { dept } = this, inBed = new Set(dept.busy.items);
    this.slots.forEach((p, i) => { if (p && !inBed.has(p)) this.slots[i] = null; });
    const placed = new Set(this.slots);
    for (const p of inBed) if (!placed.has(p)) { const i = this.slots.indexOf(null); if (i >= 0) this.slots[i] = p; }
    let free = dept.capacity - dept.busy.size;
    this.beds.forEach((el, i) => {
      const p = this.slots[i], open = !p && free-- > 0;
      el.setAttribute('fill', p ? COLOURS[p.level] : open ? '#fff' : '#eceef3');
      el.setAttribute('stroke', open ? '#8a90a0' : 'none');
      el.setAttribute('stroke-width', 1.5);
    });
    const line = dept.queues.flatMap((q, l) => q.slice(dept.heads[l]));
    this.seats.forEach((el, i) => el.setAttribute('fill', line[i] ? COLOURS[line[i].level] : 'none'));
    const seen = this.people.filter((p) => p.arrive >= FIRST && p.start !== undefined);
    this.stat[0].textContent = line.length;
    this.stat[1].textContent = seen.length ? minutes(mean(seen.map((p) => p.start - p.arrive))) : '–';
  }
}

const minutes = (m) => (m < 1 ? '<1' : Math.round(m)) + ' min';

function drawChart() {
  const load = workload(department(curves, perDay)), chart = $('chart'), W = 1000, H = 280, L = 34, B = 26, TOP = 8;
  const lines = [[t.needed, load, '#f47230'], ...rooms.map((r, i) =>
    [`${t[r.side]}: ${t[r.choice]}`, bedsFor(r.timetable.starts), ['#8a90a0', '#2f6bea'][i]])];
  const top = Math.ceil(Math.max(...lines.flatMap((l) => l[1])) / 10) * 10;
  const x = (h) => L + (h / 24) * (W - L), y = (v) => TOP + (1 - v / top) * (H - TOP - B);
  chart.replaceChildren(); chart.setAttribute('viewBox', `0 0 ${W} ${H}`);
  for (let v = 0; v <= top; v += 10) {
    chart.append(svg('line', { x1: L, x2: W, y1: y(v), y2: y(v), stroke: '#e6e8ee' }));
    const mark = svg('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }); mark.textContent = v; chart.append(mark);
  }
  for (let h = 0; h <= 24; h += 6) {
    const mark = svg('text', { x: x(h), y: H - 6, 'text-anchor': h === 0 ? 'start' : h === 24 ? 'end' : 'middle' });
    mark.textContent = `${String(h % 24).padStart(2, '0')}:00`; chart.append(mark);
  }
  lines.slice(1).concat([lines[0]]).forEach(([name, values, colour]) => {
    const step = values !== load;
    const d = values.map((v, h) => step ? `${h ? 'L' : 'M'}${x(h)} ${y(v)}L${x(h + 1)} ${y(v)}` : `${h ? 'L' : 'M'}${x(h + 0.5)} ${y(v)}`).join('');
    const path = svg('path', { d, fill: 'none', stroke: colour, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    chart.append(path);
  });
  const cursor = svg('line', { id: 'cursor', y1: TOP, y2: H - B, stroke: '#2b2436', 'stroke-width': 1.2, 'stroke-dasharray': '4 4' });
  chart.append(cursor);
  chart.setAttribute('aria-label', `${t.chart}: ${load.map((v, h) => `${h}:00 ${Math.round(v)}`).join(', ')}`);
  $('chartLegend').replaceChildren(...lines.map(([name, , colour]) => {
    const li = document.createElement('li'), i = document.createElement('i');
    i.style.background = colour; li.append(i, name); return li;
  }));
  moveClock();
}

function moveClock() {
  const m = now % DAY, x = 34 + (m / DAY) * 966, cursor = $('cursor');
  $('clock').textContent = `${t.day} ${Math.floor(now / DAY) - 6}, ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60 / 10) * 10).padStart(2, '0')}`;
  cursor?.setAttribute('x1', x); cursor?.setAttribute('x2', x);
}

function restart() {
  now = FIRST;
  const model = { ...department(curves, perDay), days: DAYS };
  patients = drawPatients(model, 11);
  longRun = [21, 22, 23, 24].map((seed) => drawPatients(model, seed));
  rooms.forEach((r) => r.reset());
  drawChart();
}

const rooms = [new Room('flat', 'left'), new Room('follow_workload', 'right')];
$('volume').value = perDay; $('volumeText').textContent = perDay;
$('volume').oninput = () => { perDay = +$('volume').value; $('volumeText').textContent = perDay; };
$('volume').onchange = restart;
const showPlay = () => { $('play').textContent = playing ? t.pause : t.play; };
$('play').onclick = () => { playing = !playing; showPlay(); };

function translate() {
  t = COPY[language()];
  document.documentElement.lang = language();
  document.title = `ER Flow: ${t.title}`;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
  for (const r of rooms) {
    r.select.setAttribute('aria-label', `${t[r.side]}: ${t.timetable}`);
    [...r.select.options].forEach((o) => { o.textContent = t[o.value]; });
  }
  showPlay();
}
if (host) { // embedded: the page around it has its own title, and the frame grows to fit
  document.body.classList.add('embedded');
  new MutationObserver(() => { translate(); drawChart(); }).observe(host, { attributes: true, attributeFilter: ['lang'] });
  new ResizeObserver(() => { window.frameElement.style.height = `${document.querySelector('main').offsetHeight}px`; })
    .observe(document.querySelector('main'));
}
translate(); restart();

let last = performance.now();
requestAnimationFrame(function frame(time) {
  // the first frame can carry a timestamp from before the page finished loading
  const elapsed = Math.min(Math.max(time - last, 0), 100) / 1000; last = time;
  if (playing) {
    now += elapsed * +$('speed').value;
    if (now >= DAYS * DAY) restart();
    rooms.forEach((r) => { r.dept.run(now); r.draw(); });
    moveClock();
  }
  requestAnimationFrame(frame);
});
