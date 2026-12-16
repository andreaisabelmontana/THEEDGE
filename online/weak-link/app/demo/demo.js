import { supplied, weakLinks } from '../src/graph.js';
import { load } from '../src/town.js';
import { COPY } from './copy.js';

const [data, study] = await Promise.all(['../data/town.json', '../results/study.json']
  .map((u) => fetch(new URL(u, import.meta.url)).then((r) => r.json())));
const town = load(data);
const extra = study.plan.map(({ a, b, length }, i) => ({ id: `+${i + 1}`, a, b, length, fresh: true }));

// Inside another page the demo follows that page's language; alone it reads ?lang=.
const host = window.frameElement?.ownerDocument.documentElement;
const language = () => {
  const code = (host ? host.lang : new URLSearchParams(location.search).get('lang') || 'en').slice(0, 2);
  return COPY[code] ? code : 'en';
};
let t = COPY[language()];
const $ = (id) => document.getElementById(id);
const svg = (tag, attrs, parent) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  parent?.append(el); return el;
};
const percent = (x) => x.toLocaleString(language(), { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const share = (x) => (x > 0 && x < 0.0005 ? '<' + percent(0.001) : percent(x));
const name = (l) => `${l.fresh ? t.fresh : t[l.type ?? 'pipe']} ${l.id.replace(/^(PUMP_|PRV-|p)/, '')}`;

// ---------- the map
const map = $('map'), PAD = 70;
const xs = town.nodes.map((n) => n.x), ys = town.nodes.map((n) => n.y);
const left = Math.min(...xs) - PAD, top = Math.max(...ys) + PAD, W = Math.max(...xs) - left + PAD, H = top - Math.min(...ys) + PAD;
const at = town.nodes.map((n) => [n.x - left, top - n.y]);
const layer = { lines: svg('g', {}, map), marks: svg('g', {}, map), crosses: svg('g', {}, map) };
const all = [...town.links, ...extra];
const line = (l, parent, attrs = {}) => svg('line', { x1: at[l.a][0], y1: at[l.a][1], x2: at[l.b][0], y2: at[l.b][1], ...attrs }, parent);
const drawn = all.map((l) => line(l, layer.lines));
const pointer = svg('line', { id: 'pointer', visibility: 'hidden' }, layer.lines);
const labels = town.nodes.flatMap((n, i) => {
  if (!n.kind) return [];
  const dot = svg('circle', { cx: at[i][0], cy: at[i][1], fill: '#2b2436', stroke: '#fff' }, layer.marks);
  const right = at[i][0] > W * 0.8;
  return [{ dot, kind: n.kind, right, x: at[i][0], text: svg('text', { y: at[i][1], 'dominant-baseline': 'central', 'text-anchor': right ? 'end' : 'start' }, layer.marks) }];
});

let zoom = 1, centre = [W / 2, H / 2];
function frame() {
  const w = W / zoom, h = H / zoom;
  centre = [Math.min(Math.max(centre[0], w / 2), W - w / 2), Math.min(Math.max(centre[1], h / 2), H - h / 2)];
  map.setAttribute('viewBox', `${centre[0] - w / 2} ${centre[1] - h / 2} ${w} ${h}`);
  map.classList.toggle('zoomed', zoom > 1);
  $('in').disabled = zoom >= 8; $('out').disabled = zoom <= 1;
  const px = w / (map.clientWidth || 780); // map units in one screen pixel
  for (const l of labels) {
    l.dot.setAttribute('r', 6 * px); l.dot.setAttribute('stroke-width', 2 * px);
    l.text.setAttribute('x', l.x + (l.right ? -11 : 11) * px); l.text.setAttribute('font-size', 13 * px); l.text.setAttribute('stroke-width', 4 * px);
  }
  for (const c of layer.crosses.children) { c.setAttribute('font-size', 24 * px); c.setAttribute('stroke-width', 4 * px); }
}
const zoomBy = (f) => { zoom = Math.min(8, Math.max(1, zoom * f)); frame(); };
$('in').onclick = () => zoomBy(2); $('out').onclick = () => zoomBy(0.5);

// ---------- state
const closed = new Set();
let built = false, links = town.links, lost = [], wet = [];
function update() {
  links = built ? all : town.links;
  for (const i of closed) if (i >= links.length) closed.delete(i);
  const started = performance.now();
  lost = weakLinks(town.count, links, town.use, town.sources, closed).lost;
  const took = performance.now() - started;
  wet = supplied(town.count, links, town.sources, closed);
  const dryUse = town.use.reduce((sum, u, v) => sum + (wet[v] ? 0 : u), 0);
  const weak = links.map((_, i) => i).filter((i) => lost[i] > 1e-9).sort((a, b) => lost[b] - lost[a]);

  drawn.forEach((el, i) => {
    const l = all[i], state = closed.has(i) ? 'shut' : !wet[l.a] ? 'dry' : lost[i] > 1e-9 ? 'weak' : l.fresh ? 'fresh' : 'served';
    el.setAttribute('class', state);
    el.style.display = i < links.length ? '' : 'none';
    el.style.strokeWidth = state === 'weak' ? Math.min(7, 2.6 + 14 * Math.sqrt(lost[i] / town.total)) : '';
  });
  layer.crosses.replaceChildren();
  for (const i of closed) {
    const [a, b] = [at[all[i].a], at[all[i].b]];
    svg('text', { class: 'cross', x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }, layer.crosses).textContent = '×';
  }
  $('cut').textContent = share(dryUse / town.total);
  $('weak').textContent = weak.length; $('closed').textContent = closed.size;
  $('time').textContent = `${Math.max(took, 0.1).toLocaleString(language(), { maximumFractionDigits: 1 })} ms`;
  $('worst').disabled = !weak.length; $('worst').onclick = () => toggle(weak[0]);
  $('next').replaceChildren(...weak.slice(0, 5).map((i) => {
    const li = document.createElement('li'), b = document.createElement('button'), value = document.createElement('b');
    value.textContent = share(lost[i] / town.total);
    b.type = 'button'; b.style.setProperty('--w', `${(100 * lost[i]) / lost[weak[0]]}%`);
    b.append(name(links[i]), value);
    b.onclick = () => toggle(i); b.onfocus = b.onmouseenter = () => point(i); b.onblur = b.onmouseleave = () => point(-1);
    li.append(b); return li;
  }));
  if (!weak.length) $('next').append(Object.assign(document.createElement('li'), { textContent: t.none }));
  $('add').setAttribute('aria-pressed', built);
  point(-1); frame();
}
function toggle(i) { if (!closed.delete(i)) closed.add(i); update(); }
$('add').onclick = () => { built = !built; update(); };
$('reset').onclick = () => { closed.clear(); built = false; zoom = 1; update(); };

function point(i) {
  pointer.setAttribute('visibility', i < 0 ? 'hidden' : 'visible');
  if (i < 0) { $('hint').textContent = t.hint; return; }
  const l = links[i], [a, b] = [at[l.a], at[l.b]];
  Object.entries({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] }).forEach(([k, v]) => pointer.setAttribute(k, v));
  $('hint').textContent = closed.has(i) ? t.isClosed(name(l)) : !wet[l.a] ? t.isDry(name(l))
    : lost[i] > 1e-9 ? t.harmful(name(l), share(lost[i] / town.total)) : t.harmless(name(l));
}

// ---------- pointing at a pipe: the nearest one within reach of the cursor or finger
function nearest(event) {
  const box = map.getBoundingClientRect(), [vx, vy, vw] = map.getAttribute('viewBox').split(' ').map(Number), px = vw / box.width;
  const x = vx + (event.clientX - box.left) * px, y = vy + (event.clientY - box.top) * px;
  let found = -1, reach = (event.pointerType === 'touch' ? 24 : 12) * px;
  links.forEach((l, i) => {
    const [a, b] = [at[l.a], at[l.b]], dx = b[0] - a[0], dy = b[1] - a[1];
    const k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const d = Math.hypot(a[0] + k * dx - x, a[1] + k * dy - y);
    if (d < reach) { reach = d; found = i; }
  });
  return found;
}
let drag = null;
map.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, centre: [...centre], moved: false }; if (zoom > 1) map.setPointerCapture(e.pointerId); };
map.onpointermove = (e) => {
  if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
  if (drag?.moved && zoom > 1) {
    const px = W / zoom / map.clientWidth;
    centre = [drag.centre[0] - (e.clientX - drag.x) * px, drag.centre[1] - (e.clientY - drag.y) * px]; frame();
  } else if (!drag) point(nearest(e));
};
map.onpointerup = (e) => {
  const tap = drag && !drag.moved; drag = null;
  if (!tap) return;
  const i = nearest(e);
  if (i >= 0) { toggle(i); point(i); }
};
map.onpointercancel = () => { drag = null; };
map.onpointerleave = () => { if (!drag) point(-1); };

function translate() {
  t = COPY[language()];
  document.documentElement.lang = language();
  document.title = `Weak Link: ${t.title}`;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
  map.setAttribute('aria-label', t.map); $('in').ariaLabel = t.zoomIn; $('out').ariaLabel = t.zoomOut;
  for (const l of labels) l.text.textContent = t[l.kind];
  update();
}
if (host) { // embedded: the page around it has its own title, and the frame grows to fit
  document.body.classList.add('embedded');
  new MutationObserver(translate).observe(host, { attributes: true, attributeFilter: ['lang'] });
  new ResizeObserver(() => { window.frameElement.style.height = `${document.querySelector('main').offsetHeight}px`; })
    .observe(document.querySelector('main'));
}
new ResizeObserver(frame).observe(map);
translate();
