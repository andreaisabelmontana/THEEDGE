import { sortListings, measure } from './dedupe.js';

const text = {
  en: { all: 'All', new: 'New', duplicate: 'Repeat', review: 'Needs review', search: 'Search listings', listing: 'Listing', result: 'Result', why: 'Why', none: 'No listings match.',
    same: id => `Same link and edition as ${id}`, title: id => `Same title as ${id}`, deadline: 'No deadline given', link: 'Link can’t be read', fresh: 'First time seen', edition: 'edition' },
  es: { all: 'Todas', new: 'Nueva', duplicate: 'Repetida', review: 'Por revisar', search: 'Buscar convocatorias', listing: 'Convocatoria', result: 'Resultado', why: 'Motivo', none: 'No hay convocatorias que coincidan.',
    same: id => `Mismo enlace y edición que ${id}`, title: id => `Mismo título que ${id}`, deadline: 'Sin fecha de cierre', link: 'No se puede leer el enlace', fresh: 'Primera vez que aparece', edition: 'edición' },
  de: { all: 'Alle', new: 'Neu', duplicate: 'Duplikat', review: 'Zu prüfen', search: 'Ausschreibungen suchen', listing: 'Ausschreibung', result: 'Ergebnis', why: 'Grund', none: 'Keine passenden Ausschreibungen.',
    same: id => `Gleicher Link und gleiche Ausgabe wie ${id}`, title: id => `Gleicher Titel wie ${id}`, deadline: 'Keine Frist angegeben', link: 'Link nicht lesbar', fresh: 'Zum ersten Mal gesehen', edition: 'Ausgabe' }
};
const root = document.getElementById('dedupe-demo');
const { listings } = await (await fetch(new URL('./sample.json', import.meta.url))).json();
const sorted = sortListings(listings), totals = measure(sorted);
const rows = sorted.toReversed(); // latest first
root.querySelectorAll('[data-total]').forEach(node => { node.textContent = totals[node.dataset.total]; });
const search = root.querySelector('input'), body = root.querySelector('tbody'), empty = root.querySelector('.dd-empty');
const buttons = [...root.querySelectorAll('button[data-result]')];
let active = 'all';

function reason(row, t) {
  if (row.result === 'duplicate') return t.same(row.match);
  if (row.reason === 'title') return t.title(row.match);
  return t[row.reason] || t.fresh;
}

function render() {
  const t = text[document.documentElement.lang] || text.en, query = search.value.trim().toLowerCase();
  search.placeholder = t.search;
  search.setAttribute('aria-label', t.search);
  root.querySelectorAll('th[data-head]').forEach(node => { node.textContent = t[node.dataset.head]; });
  for (const button of buttons) {
    const kind = button.dataset.result;
    const count = kind === 'all' ? rows.length : rows.filter(row => row.result === kind).length;
    button.textContent = `${t[kind]} (${count})`;
    button.setAttribute('aria-pressed', String(kind === active));
  }
  const shown = rows.filter(row => (active === 'all' || row.result === active)
    && `${row.id} ${row.title} ${row.url}`.toLowerCase().includes(query));
  body.replaceChildren(...shown.map(row => {
    const line = document.createElement('tr');
    const cell = (...parts) => { const td = document.createElement('td'); td.append(...parts); line.append(td); };
    const name = document.createElement('b'), link = document.createElement('small'), tag = document.createElement('span');
    name.textContent = `${row.id} · ${row.title}`;
    link.textContent = `${row.url.replace('https://', '')} · ${t.edition} ${row.edition}`;
    tag.textContent = t[row.result];
    tag.className = `dd-tag is-${row.result}`;
    cell(name, link);
    cell(tag);
    cell(reason(row, t));
    return line;
  }));
  empty.textContent = t.none;
  empty.hidden = shown.length > 0;
}

buttons.forEach(button => button.addEventListener('click', () => { active = button.dataset.result; render(); }));
search.addEventListener('input', render);
new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
render();
root.hidden = false;
