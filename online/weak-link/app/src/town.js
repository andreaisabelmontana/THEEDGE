import { weakLinks } from './graph.js';

export const load = ({ nodes, links }) => ({
  nodes, links, count: nodes.length,
  use: Float64Array.from(nodes, (n) => n.use),
  sources: nodes.flatMap((n, i) => (n.kind === 'source' ? [i] : [])),
  total: nodes.reduce((sum, n) => sum + n.use, 0),
});

// Share of the town's water lost to one pipe break, averaged over every metre of pipe.
export function averageLoss(town, links = town.links) {
  const { lost } = weakLinks(town.count, links, town.use, town.sources);
  let harm = 0, metres = 0;
  links.forEach((l, i) => { harm += l.length * lost[i]; metres += l.length; });
  return harm / metres / town.total;
}

// Valves and pumps separate areas of different pressure. A new pipe must not join two of them.
export function zones({ count, links }) {
  const root = Int32Array.from({ length: count }, (_, i) => i);
  const find = (v) => { while (root[v] !== v) v = root[v] = root[root[v]]; return v; };
  for (const l of links) if (!l.type) root[find(l.a)] = find(l.b);
  return root.map((_, v) => find(v));
}

export function candidates(town, reach) {
  const zone = zones(town), joined = new Set(town.links.map((l) => [l.a, l.b].sort((x, y) => x - y).join()));
  const found = [];
  for (let a = 0; a < town.count; a++) for (let b = a + 1; b < town.count; b++) {
    const A = town.nodes[a], B = town.nodes[b], length = Math.hypot(A.x - B.x, A.y - B.y);
    if (length <= reach && zone[a] === zone[b] && !A.kind && !B.kind && !joined.has(`${a},${b}`)) found.push({ a, b, length: +length.toFixed(1) });
  }
  return found;
}

// Greedy plan: keep adding the pipe that lowers the average loss most per metre of new pipe.
export function planPipes(town, { reach, steps }) {
  const options = candidates(town, reach), plan = [];
  let links = town.links, now = averageLoss(town);
  while (plan.length < steps) {
    let best, score = 0;
    for (const pipe of options) {
      const after = averageLoss(town, [...links, pipe]), gain = (now - after) / pipe.length;
      if (gain > score) { score = gain; best = { ...pipe, averageLoss: after }; }
    }
    if (!best) break;
    plan.push(best); links = [...links, best]; now = best.averageLoss;
  }
  return { plan, options: options.length };
}
