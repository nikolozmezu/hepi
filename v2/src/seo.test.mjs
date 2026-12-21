// Run after build.mjs. Inspect the published files without rebuilding or changing them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { seoHead } from './seo.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const unescapeURL = value => value.replaceAll('&amp;', '&');
const canonical = html => unescapeURL(html.match(/<link rel="canonical" href="([^"]+)">/)[1]);
const site = canonical(read('index.html'));
const paths = ['ka', 'en'].flatMap(lang =>
  readdirSync(new URL(lang + '/', root), { recursive: true })
    .filter(file => file.endsWith('index.html'))
    .map(file => lang + '/' + file.replaceAll('\\', '/').slice(0, -'index.html'.length)));

test('sitemap contains each localized canonical exactly once', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => unescapeURL(m[1]));
  const expected = paths.map(path => path === 'ka/' ? site : site + path);
  assert.deepEqual(urls.sort(), expected.sort());
  assert.ok(read('robots.txt').includes('Sitemap: ' + site + 'sitemap.xml'));
  assert.doesNotMatch(read('robots.txt'), /Disallow:\s*\//i);
});

test('language links, previews and article data agree with the rendered content', () => {
  for (const path of ['', ...paths]) {
    const html = read(path + 'index.html');
    const head = html.split('</head>')[0];
    const lang = path.startsWith('en/') ? 'en' : 'ka';
    const suffix = path.slice(3);
    const ka = suffix ? site + 'ka/' + suffix : site;
    const en = site + 'en/' + suffix;
    const url = lang === 'ka' ? ka : en;
    const alternates = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    const values = Object.fromEntries([...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)]
      .map(([, key, value]) => [key, value]));
    assert.equal(head.match(/rel="canonical"/g)?.length, 1, path);
    assert.equal(canonical(head), url, path);
    assert.equal(alternates.length, 3, path);
    assert.deepEqual(Object.fromEntries(alternates.map(([, k, v]) => [k, unescapeURL(v)])), { ka, en, 'x-default': ka }, path);
    assert.doesNotMatch(head, /\b(?:noindex|nofollow)\b/i);
    assert.equal(unescapeURL(values['og:url']), url);
    assert.equal(values['og:title'], head.match(/<title>(.+)<\/title>/)[1]);
    assert.equal(values['og:description'], values.description);
    const image = unescapeURL(values['og:image']);
    assert.equal(unescapeURL(values['twitter:image']), image);
    assert.ok(image.startsWith(site + 'assets/'), image);
    if (values['og:type'] === 'article') {
      assert.ok(existsSync(new URL(image.slice(site.length), root)), image);
    } else {
      assert.equal(image, site + 'assets/share.jpg');
    }
    const json = head.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
    if (!suffix) {
      const graph = JSON.parse(json)['@graph'];
      assert.ok(graph.some(item => item['@type'] === 'WebSite' && item.url === site));
      assert.ok(graph.some(item => item['@type'] === 'Organization' && item.name === 'HEPI'));
    } else if (/^programs\/[^/]+\/$/.test(suffix)) {
      const course = JSON.parse(json);
      assert.equal(course['@type'], 'Course');
      assert.equal(course.url, url);
      assert.equal(course.inLanguage, lang);
      assert.equal(course.provider.name, 'HEPI');
      assert.equal(course.description, unescapeURL(values.description));
      assert.equal(course.name, html.match(/<h1 id="course-title">([^<]+)<\/h1>/)[1]);
    } else if (/^blog\/[^/]+\/$/.test(suffix)) {
      const article = JSON.parse(json);
      assert.equal(article['@type'], 'Article');
      assert.equal(article.url, url);
      assert.equal(article.inLanguage, lang);
      assert.equal(article.image, image);
      assert.equal(article.datePublished, html.match(/<time datetime="([^"]+)"/)[1]);
      assert.equal(article.headline, html.match(/<h1>([^<]+)<\/h1>/)[1].replaceAll('&amp;', '&'));
    }
  }
});

test('the HEPI social card exists', () => {
  assert.ok(existsSync(new URL('assets/share.jpg', root)), 'Missing assets/share.jpg');
});

test('a different base path stays intact and HTML entities are not escaped twice', () => {
  const html = '<title>Teams &amp; AI</title><meta name="description" content="A &quot;quote&quot;">';
  const page = { path: 'programs/' };
  const args = { html, lang: 'en', name: 'programs', page };
  const head = seoHead({ ...args, site: new URL('https://example.org/a/b/') });
  assert.equal(canonical(head), 'https://example.org/a/b/en/programs/');
  assert.ok(head.includes('content="Teams &amp; AI"'));
  assert.ok(head.includes('content="A &quot;quote&quot;"'));
  assert.throws(() => seoHead({ ...args, site: new URL('https://example.org/?preview') }), /HEPI_SITE_URL/);
});
