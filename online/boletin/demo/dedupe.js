// Sorts incoming opportunity listings: new, duplicate, or needs a person to check.
// A listing is only dropped when its cleaned link AND its edition match one already seen.
// A matching title alone is never enough: it is flagged for review instead.

export function cleanUrl(raw) {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Needs a plain https link');
  url.hash = '';
  for (const name of [...url.searchParams.keys()]) {
    if (/^(utm_|fbclid$|gclid$)/i.test(name)) url.searchParams.delete(name);
  }
  url.searchParams.sort();
  url.pathname = url.pathname.replace(/\/+$/, '') || '/';
  return url.href;
}

const plain = text => text.normalize('NFKC').toLowerCase().trim();

export function sortListings(listings) {
  const seen = new Map(), titles = new Map();
  return listings.map(item => {
    let url;
    try { url = cleanUrl(item.url); } catch { return { ...item, result: 'review', reason: 'link' }; }
    const key = JSON.stringify([url, plain(item.edition)]);
    if (seen.has(key)) return { ...item, result: 'duplicate', match: seen.get(key) };
    const title = plain(item.title), sameTitle = titles.get(title);
    seen.set(key, item.id);
    if (!titles.has(title)) titles.set(title, item.id);
    if (sameTitle) return { ...item, result: 'review', reason: 'title', match: sameTitle };
    if (!item.deadline) return { ...item, result: 'review', reason: 'deadline' };
    return { ...item, result: 'new' };
  });
}

// Compares the decisions with the hand-written answers ("duplicateOf") in the sample.
export function measure(sorted) {
  const repeats = sorted.filter(item => item.duplicateOf);
  const count = result => repeats.filter(item => item.result === result).length;
  return {
    listings: sorted.length,
    repeats: repeats.length,
    removed: count('duplicate'),
    flagged: count('review'),
    missed: count('new'),
    wronglyRemoved: sorted.filter(item => item.result === 'duplicate' && !item.duplicateOf).length
  };
}
