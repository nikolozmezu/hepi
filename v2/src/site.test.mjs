// Static checks that also work in an unpacked copy without a web server.
import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = url => readFileSync(url, 'utf8');
const names = ['index.html', ...['ka', 'en'].flatMap(lang =>
  readdirSync(new URL(lang + '/',root), { recursive: true })
    .filter(name => name.endsWith('index.html'))
    .map(name => lang + '/' + name.replaceAll('\\', '/')))];
const pages = new Map(names.map(name => {
  const url = new URL(name, root);
  const html = read(url);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  return [url.href, {name, html, ids:new Set(ids), total:ids.length}];
}));

function resolveLocal(value, base) {
  const url = new URL(value.replaceAll('&amp;', '&'), base);
  const fragment = url.hash.slice(1);
  const view = url.searchParams.get('view');
  url.hash = url.search = '';
  assert.ok(url.href.startsWith(root.href), value + ' leaves site in ' + base);
  assert.ok(existsSync(url), 'Missing file ' + value + ' in ' + base);
  const target = pages.get(url.href);
  if (fragment) assert.ok(target?.ids.has(fragment), 'Unknown fragment ' + value + ' in ' + base);
  if (view) assert.ok(target?.ids.has(view), 'Missing dialog ' + value + ' in ' + base);
  return url.href;
}

test('Both languages have the same pages, one main heading per page and unique IDs', () => {
  const routes = lang => names.filter(n => n.startsWith(lang + '/')).map(n => n.slice(3)).sort();
  assert.deepEqual(routes('ka'),routes('en'));
  assert.ok(routes('ka').length >= 18);
  for (const {html,ids,total,name} of pages.values()) {
    assert.equal(ids.size,total,'Duplicate ID in ' + name);
    assert.equal(html.match(/<h1\b/g)?.length,1,name);
    assert.ok(html.includes('<html lang="' + (name.startsWith('en/') ? 'en' : 'ka') + '">'),name);
    assert.doesNotMatch(html,/%%|@@|\{\{|\[(?:icon|nav):/);
    for (const [,id] of html.matchAll(/\s(?:data-open|aria-controls|aria-describedby|aria-labelledby)="([^"]+)"/g)) {
      for (const part of id.split(/\s+/)) {
        if (part !== 'panel-title') assert.ok(ids.has(part),'Missing ID ' + part + ' in ' + name);
      }
    }
  }
});

test('All pages are reachable and local routes, anchors, dialogs, photos and fonts resolve', () => {
  const links = new Map();
  for (const [url,{html,name}] of pages) {
    const destinations = [];
    links.set(url,destinations);
    for (const [,link] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (link.startsWith('mailto:')) {
        assert.equal(link, 'mailto:contact@hepi.ge', name);
        continue;
      }
      if (/^https?:\/\//.test(link)) continue;
      const key = resolveLocal(link,url);
      if (pages.has(key)) destinations.push(key);
    }
    for (const [,set] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
      for (const item of set.split(',')) resolveLocal(item.trim().split(' ')[0],url);
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag,/ alt="/,name);
      assert.match(tag,/ width="\d+"/,name);
      assert.match(tag,/ height="\d+"/,name);
    }
  }
  const seen = new Set([new URL('index.html',root).href]);
  for (const page of seen) for (const link of links.get(page)) seen.add(link);
  assert.equal(seen.size,pages.size,'Orphan pages');
  for (const css of readdirSync(root).filter(f=>f.endsWith('.css'))) {
    const url = new URL(css,root);
    for (const [,src] of read(url).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (!src.startsWith('data:')) resolveLocal(src,url);
    }
  }
});

test('Brand, enquiry channel and new programme notices stay visible', () => {
  for (const {name,html} of pages.values()) {
    assert.ok(html.includes('assets/hepi-navy.png') && html.includes('assets/hepi.png'),name);
    assert.ok(html.includes('Human–AI Empowerment,<br>Productivity &amp; Innovation'),name);
    assert.ok(html.includes('href="mailto:contact@hepi.ge"'),name);
    if (/^(?:(?:ka|en)\/)?index\.html$/.test(name)) {
      assert.ok(html.includes(name.startsWith('en/') ? 'Business growth starts with people.' : 'ბიზნესის ზრდა ადამიანებით იწყება.'),name);
      assert.equal(html.match(/<details [^>]*class="service"/g).length,4);
      assert.ok(html.includes(name.startsWith('en/') ? 'In development' : 'მზადდება'),name);
    }
    if (html.includes('id="training-request"')) {
      assert.ok(html.includes(name.startsWith('en/') ? 'does not reserve a seat' : 'ადგილის დაჯავშნას არ ნიშნავს'),name);
    }
  }
});
