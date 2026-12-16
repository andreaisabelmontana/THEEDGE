// Writes sample.json. Every organization, title, link and date here is invented.
import { writeFileSync } from 'node:fs';
const base = [
  ['Andes Research Fellowship','education'],['Blue River Community Fund','grants'],['Young Filmmakers Prize','awards'],['Green Roof Pilot Grants','grants'],
  ['Open Data Summer School','education'],['Museum Exchange Residency','calls'],['Women in Robotics Scholarship','education'],['Urban Cycling Award','awards'],
  ['Public Health Seed Fund','grants'],['Night Photography Contest','awards'],['Coastal Cities Forum','calls'],['Rural Teachers Programme','education'],
  ['Circular Fashion Challenge','awards'],['Library Innovation Grants','grants'],['Peacebuilding Short Course','education'],['Street Music Residency','calls'],
  ['Clean Air Data Prize','awards'],['Social Enterprise Accelerator','calls'],['Food Waste Grants','grants'],['Translation Fellowship','education'],
  ['Accessible Design Award','awards'],['Community Radio Fund','grants'],['Climate Reporting Course','education'],['Mural Artists Open Call','calls'],
  ['Water Labs Grant','grants'],['Youth Delegates Programme','calls'],['Children’s Book Prize','awards'],['Heritage Crafts Fund','grants'],
  ['Civic Tech Bootcamp','education'],['Sports for Inclusion Grant','grants']
];
const slug = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-');
const day = i => `2027-${String(1 + i % 9).padStart(2,'0')}-${String(1 + (i * 7) % 28).padStart(2,'0')}`;
const rows = base.map(([title, type], i) => ({ id: `S${String(i + 1).padStart(2,'0')}`, title, type, edition: '2027',
  url: `https://org-${i + 1}.example/${slug(title)}`, deadline: i === 11 || i === 20 ? '' : day(i) }));
const add = (from, change) => { const r = rows[from - 1]; rows.push({ ...r, id: `S${rows.length + 1}`, ...change(r) }); };
// Same page, link written differently.
[['?utm_source=newsletter',3],['/',7],['#apply',9],['?fbclid=abc123',14],['/?utm_campaign=spring',18],['?gclid=xyz',25]]
  .forEach(([tail, n]) => add(n, r => ({ url: r.url + tail, duplicateOf: r.id })));
// Same call, reposted on another site with the same title.
[2, 10, 16, 23].forEach(n => add(n, r => ({ url: `https://reposts.example/item/${n}`, duplicateOf: r.id })));
// Same call, reposted with a new title.
[[5,'Summer School on Open Data'],[22,'Funding for Local Radio Stations']]
  .forEach(([n, title]) => add(n, r => ({ title, url: `https://noticeboard.example/${n}`, duplicateOf: r.id })));
// Not repeats: last year's page reused for a new edition.
[1, 13, 27].forEach(n => add(n, () => ({ edition: '2028', deadline: day(n).replace('2027', '2028') })));
writeFileSync(new URL('./sample.json', import.meta.url), JSON.stringify({ note: 'Invented sample data. No real organizations or calls.', listings: rows }, null, 1) + '\n');
