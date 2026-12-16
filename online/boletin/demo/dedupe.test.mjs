import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('./dedupe.js', import.meta.url), 'utf8');
const { cleanUrl, sortListings, measure } = await import('data:text/javascript,' + encodeURIComponent(source));
const { listings } = JSON.parse(readFileSync(new URL('./sample.json', import.meta.url), 'utf8'));
const row = change => ({ id: 'a', title: 'A grant', edition: '2027', url: 'https://a.example/x', deadline: '2027-05-01', ...change });

test('tracking tags, trailing slashes and anchors do not change a link', () => {
  for (const tail of ['?utm_source=x', '/', '#top', '?gclid=1']) assert.equal(cleanUrl('https://a.example/x' + tail), 'https://a.example/x');
  assert.equal(cleanUrl('https://a.example/x?id=2'), 'https://a.example/x?id=2');
});
test('a new edition on the same page is never removed', () => {
  assert.equal(sortListings([row(), row({ id: 'b', edition: '2028' })])[1].result, 'review');
});
test('the same title on another site is flagged, not removed', () => {
  const second = sortListings([row(), row({ id: 'b', url: 'https://b.example/y' })])[1];
  assert.deepEqual([second.result, second.reason, second.match], ['review', 'title', 'a']);
});
test('bad links and missing deadlines go to a person', () => {
  assert.equal(sortListings([row({ url: 'http://a.example' })])[0].reason, 'link');
  assert.equal(sortListings([row({ deadline: '' })])[0].reason, 'deadline');
});
test('result on the sample', () => {
  assert.deepEqual(measure(sortListings(listings)), { listings: 45, repeats: 12, removed: 6, flagged: 4, missed: 2, wronglyRemoved: 0 });
});
