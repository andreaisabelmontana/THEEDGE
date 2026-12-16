// A water network as a graph. Links: { a, b, oneWay }, where one-way links only carry water from a to b.

// Compact adjacency: the links leaving node v are out.link[out.start[v] .. out.start[v + 1]].
export function adjacency(count, links, closed = new Set()) {
  const start = new Int32Array(count + 2);
  const each = (visit) => links.forEach((l, i) => {
    if (closed.has(i)) return;
    visit(l.a, l.b, i);
    if (!l.oneWay) visit(l.b, l.a, i);
  });
  each((from) => { start[from + 2]++; });
  for (let v = 2; v < start.length; v++) start[v] += start[v - 1];
  const to = new Int32Array(start[count + 1]), link = new Int32Array(to.length);
  each((from, next, i) => { const k = start[from + 1]++; to[k] = next; link[k] = i; });
  return { start, to, link };
}

// Breadth-first search from every source: 1 for each node that still gets water.
export const supplied = (count, links, sources, closed) => search(adjacency(count, links, closed), count, sources);
export function search({ start, to, link }, count, sources, skip = -1) {
  const wet = new Uint8Array(count), queue = new Int32Array(count);
  let tail = 0;
  for (const s of sources) if (!wet[s]) { wet[s] = 1; queue[tail++] = s; }
  for (let head = 0; head < tail; head++) {
    const v = queue[head];
    for (let k = start[v]; k < start[v + 1]; k++) if (!wet[to[k]] && link[k] !== skip) { wet[to[k]] = 1; queue[tail++] = to[k]; }
  }
  return wet;
}

// For every link at once: how much water use is lost if that link alone closes.
// Each link becomes a node of its own. A link is a weak point for a junction when every route
// from the sources passes through it, which means that it dominates the junction.
// Returns { lost, parent, order }; parent is the dominator tree, with links stored after the nodes.
export function weakLinks(count, links, use, sources, closed = new Set()) {
  const root = count + links.length, size = root + 1;
  const { start, to, link } = adjacency(count, links, closed);
  const isSource = new Uint8Array(count);
  for (const s of sources) isSource[s] = 1;

  // 1. Depth-first search from a root that feeds every source. Numbers start at 1.
  const number = new Int32Array(size), order = new Int32Array(size + 1), up = new Int32Array(size + 1);
  const next = start.slice(0, count), stack = new Int32Array(size);
  let n = 0;
  const visit = (v, from) => { number[v] = ++n; order[n] = v; up[n] = from; };
  visit(root, 0);
  for (const s of sources) {
    if (number[s]) continue;
    visit(s, 1);
    let top = 0; stack[0] = s;
    while (top >= 0) {
      const v = stack[top];
      if (next[v] === start[v + 1]) { top--; continue; }
      const k = next[v]++, through = count + link[k];
      if (!number[through]) visit(through, number[v]);
      if (!number[to[k]]) { visit(to[k], number[through]); stack[++top] = to[k]; }
    }
  }

  // 2. Lengauer and Tarjan's algorithm, working on search numbers from here on.
  const semi = new Int32Array(n + 1), best = new Int32Array(n + 1), parent = new Int32Array(n + 1);
  const above = new Int32Array(n + 1), bucket = new Int32Array(n + 1), sibling = new Int32Array(n + 1);
  for (let i = 1; i <= n; i++) semi[i] = best[i] = i;
  const path = [];
  const evaluate = (v) => { // the node with the smallest semidominator on the path above v
    if (!above[v]) return v;
    let u = v;
    while (above[above[u]]) { path.push(u); u = above[u]; }
    while (path.length) {
      const w = path.pop(), a = above[w];
      if (semi[best[a]] < semi[best[w]]) best[w] = best[a];
      above[w] = above[a];
    }
    return best[v];
  };
  const incoming = reverse(count, links, closed);
  for (let w = n; w > 1; w--) {
    const v = order[w];
    const consider = (p) => { if (number[p]) { const s = semi[evaluate(number[p])]; if (s < semi[w]) semi[w] = s; } };
    if (v >= count) { const l = links[v - count]; consider(l.a); if (!l.oneWay) consider(l.b); }
    else {
      if (isSource[v]) consider(root);
      for (let k = incoming.start[v]; k < incoming.start[v + 1]; k++) consider(count + incoming.link[k]);
    }
    sibling[w] = bucket[semi[w]]; bucket[semi[w]] = w;
    above[w] = up[w];
    for (let x = bucket[up[w]]; x; x = sibling[x]) { const u = evaluate(x); parent[x] = semi[u] < semi[x] ? u : up[w]; }
    bucket[up[w]] = 0;
  }
  for (let w = 2; w <= n; w++) if (parent[w] !== semi[w]) parent[w] = parent[parent[w]];

  // 3. Add up water use from the leaves of the dominator tree. Each link's total is what closing it would cut.
  const below = new Float64Array(n + 1), lost = new Float64Array(links.length);
  for (let w = n; w > 1; w--) {
    const v = order[w];
    if (v < count) below[w] += use[v]; else lost[v - count] = below[w];
    below[parent[w]] += below[w];
  }
  return { lost, parent, order };
}

const reverse = (count, links, closed) =>
  adjacency(count, links.map((l) => (l.oneWay ? { a: l.b, b: l.a, oneWay: true } : l)), closed);
