// Static checks that also work in an unpacked copy without a web server.
import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { Script } from 'node:vm';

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
  assert.ok(routes('ka').length >= 21);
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

test('All program entry points use real pages and no-JS visitors can request dates by email', () => {
  const slugs = ['leadership', 'ai-work', 'finance'];
  for (const {name,html} of pages.values()) {
    assert.doesNotMatch(html, /(?:data-open|[?&]view)="?(leadership|ai-work|finance)\b|<template[^>]+data-program\b/, name);
    assert.doesNotMatch(html, /class="playback"/, name);
    const locale = name.startsWith('en/') ? 'en' : 'ka';
    for (const [link,slug] of html.matchAll(/<a [^>]*data-program="([^"]+)"[^>]*>/g)) {
      const path = link.match(/href="([^"]+)"/)?.[1];
      assert.ok(path?.endsWith(locale + '/programs/' + slug + '/index.html'), name + ' ' + link);
    }
    if (/^(?:(?:ka|en)\/(?:programs\/)?)?index\.html$/.test(name)) {
      const links = [...html.matchAll(/<a class="program" [^>]+data-program="([^"]+)"/g)];
      assert.deepEqual(links.map(([,slug]) => slug), slugs, name);
    }
    const course = name.match(/\/programs\/([^/]+)\/index\.html$/)?.[1];
    if (!course) continue;
    assert.match(html, /<form class="mail-form compact" method="post" hidden>/, name);
    assert.match(html, /<noscript><a class="text-link" href="mailto:contact@hepi.ge">/, name);
    assert.ok(html.includes('topic=team&amp;program=' + course + '#contact'), name);
    assert.ok(html.includes('exercise=' + course + '#practice'), name);
  }
});

test('The contact letter sits between the back and pocket, outside the draft form', () => {
  for (const {name,html} of pages.values()) {
    if (!name.endsWith('/contact/index.html')) continue;
    const illustration = html.match(/<svg class="envelope" [\s\S]*?<\/svg>/)?.[0];
    assert.ok(illustration?.includes('aria-hidden="true"'), name);
    assert.deepEqual([...illustration.matchAll(/class="envelope-(\w+)"/g)].map(([,part]) => part),
      ['open','back','paper','pocket','shut'], name);
    assert.match(html, /class="address-rail"[\s\S]*?class="envelope"[\s\S]*?class="letter-sheet"[\s\S]*?id="contact-form"/, name);
    assert.doesNotMatch(illustration, /<(?:button|a|input)\b/);
  }
});

test('Every page has the early motion preference, keyboard shortcut and footer control', () => {
  for (const {name,html} of pages.values()) {
    const setup = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
    assert.ok(setup && setup.includes('hepi:motion'),name);
    new Script(setup, {filename:name});
    assert.match(html, /class="skip motion-toggle"/,name);
    assert.match(html, /<footer[\s\S]*?class="motion-toggle"[\s\S]*?<\/footer>/,name);
    assert.match(html, /<script src="[^"]*scroll\.js" defer><\/script>/,name);
    assert.match(html, /<script src="[^"]*motion\.js" defer><\/script>/,name);
  }
});

test('The diagnostic comparison matches both series and uses all contacts as the denominator', () => {
  for (const {name,html} of pages.values()) {
    if (!name.endsWith('/diagnostics/index.html')) continue;
    function values(id) {
      const table = html.split('id="' + id + '-data"')[1]?.split('</table>')[0];
      assert.ok(table?.includes('<tbody>'),name + ': ' + id);
      return [...table.split('<tbody>')[1].split('</tbody>')[0].matchAll(/<td>([^<]+)<\/td>/g)]
        .map(([,cell]) => cell.trim());
    }
    const series = ['web','phone'].map(id => values(id).map(Number));
    const expected = [];
    for (const offset of [0,2,4]) {
      for (const data of series) expected.push(data.slice(offset,offset + 2).join(' → '));
    }
    for (const data of series) {
      assert.equal(data.length,6);
      expected.push([0,1].map(i => (100 * data[4+i] / data[i]) + '%').join(' → '));
    }
    assert.deepEqual(values('compare'),expected,name);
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
    if (html.includes('class="course-page"')) {
      assert.ok(html.includes(name.startsWith('en/') ? 'does not reserve a seat' : 'ადგილის დაჯავშნას არ ნიშნავს'),name);
    }
  }
});
