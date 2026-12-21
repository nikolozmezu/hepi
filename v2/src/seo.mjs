import { writeFileSync } from 'node:fs';

const locales = { ka: 'ka_GE', en: 'en_GB' };
const entities = { amp: '&', quot: '"', lt: '<', gt: '>', apos: "'", '#39': "'" };
const decode = value => value.replace(/&(amp|quot|lt|gt|apos|#39);/g, (_, key) => entities[key]);
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// The two Georgian home files are identical. Prefer the public site root.
function addresses(site, page) {
  if (!['http:', 'https:'].includes(site.protocol) || site.username || site.password ||
      site.search || site.hash || !site.pathname.endsWith('/')) {
    throw Error('HEPI_SITE_URL must be a public HTTP(S) directory URL without credentials, query or fragment.');
  }
  return {
    ka: page.path ? new URL('ka/' + page.path, site).href : site.href,
    en: new URL('en/' + page.path, site).href
  };
}

// The article covers are decorative in the layout, but stand alone in shared links.
const coverText = {
  'before-automation': { ka: 'ადამიანი ხის მაგიდასთან ლეპტოპზე მუშაობს', en: 'A person working on a laptop at a wooden table' },
  delegation: { ka: 'ორი ქალი ფანჯარასთან საუბრობს', en: 'Two women talking by a window' },
  'weekly-meeting': { ka: 'ამანათებით დატვირთული ფურგონი', en: 'A delivery van loaded with parcels' },
  'ai-meeting-notes': { ka: 'გადაშლილი ბლოკნოტი და კალამი', en: 'An open notebook and pen' },
  'delivery-costs': { ka: 'დიაგრამების შედარება პლანშეტზე', en: 'Comparing charts on a tablet' },
  'sales-enquiries': { ka: 'ბარისტა მომხმარებელს ყავას აწვდის', en: 'A barista handing a customer a coffee' },
  'focus-time': { ka: 'ბლოკნოტები და ფინჯანი ხის მაგიდაზე', en: 'Notebooks and a mug on a wooden desk' }
};

function articleData(html, lang, url) {
  const headline = html.match(/<h1\b[^>]*>([^<]+)<\/h1>/)?.[1];
  const date = html.match(/<time datetime="([^"]+)"/)?.[1];
  const cover = html.match(/<figure class="post-cover">\s*(<img\b[^>]*>)/)?.[1];
  const attr = key => cover?.match(new RegExp(' ' + key + '="([^"]*)"'))?.[1];
  const src = attr('src');
  const slug = src?.match(/\/([\w-]+)\.webp$/)?.[1];
  const alt = attr('alt') || coverText[slug]?.[lang];
  if (!headline || !date || !src || !alt || !attr('width') || !attr('height')) {
    throw Error('Missing article metadata or cover description for ' + url);
  }
  return {
    headline: decode(headline), date,
    image: { url: new URL(src, url).href, type: 'image/webp', width: attr('width'), height: attr('height'), alt: decode(alt) }
  };
}

export function seoHead({ html, lang, name, page, site }) {
  const urls = addresses(site, page);
  const url = urls[lang];
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if (!url || !title || !description) throw Error('Missing page metadata for ' + lang + '/' + name);
  const article = page.parent === 'blog' ? articleData(html, lang, url) : null;
  const image = article?.image ?? {
    url: new URL('assets/share.jpg', site).href, type: 'image/jpeg', width: 1200, height: 630,
    alt: lang === 'ka' ? 'HEPI-ის ლოგო და ორი ადამიანი სამუშაო მაგიდასთან' : 'HEPI logo beside two people working together at a table'
  };
  const links = [
    `<link rel="canonical" href="${escape(url)}">`,
    ...Object.entries({ ...urls, 'x-default': urls.ka }).map(([code, href]) =>
      `<link rel="alternate" hreflang="${code}" href="${escape(href)}">`),
    '<meta name="robots" content="max-image-preview:large">'
  ];
  const social = {
    'og:type': article ? 'article' : 'website',
    'og:site_name': 'HEPI',
    'og:locale': locales[lang],
    'og:locale:alternate': locales[lang === 'ka' ? 'en' : 'ka'],
    'og:url': url,
    'og:title': decode(title),
    'og:description': decode(description),
    'og:image': image.url,
    'og:image:type': image.type,
    'og:image:width': image.width,
    'og:image:height': image.height,
    'og:image:alt': image.alt,
    'twitter:card': 'summary_large_image',
    'twitter:title': decode(title),
    'twitter:description': decode(description),
    'twitter:image': image.url,
    'twitter:image:alt': image.alt
  };
  if (article) social['article:published_time'] = article.date;
  for (const [key, value] of Object.entries(social)) {
    const attr = key.startsWith('twitter:') ? 'name' : 'property';
    links.push(`<meta ${attr}="${key}" content="${escape(value)}">`);
  }

  const organization = {
    '@type': 'Organization', '@id': site.href + '#organization', name: 'HEPI', url: site.href,
    logo: new URL('assets/favicon-180.png', site).href
  };
  const publisher = { '@id': organization['@id'] };
  let schema;
  if (name === 'home') {
    schema = { '@graph': [organization, {
      '@type': 'WebSite', '@id': site.href + '#website', name: 'HEPI', url: site.href,
      inLanguage: Object.keys(locales), publisher
    }] };
  } else if (page.program) {
    schema = {
      '@type': 'Course', name: decode(title.replace(/ — HEPI$/, '')), description: decode(description),
      url, inLanguage: lang, provider: organization
    };
  } else if (article) {
    schema = {
      '@type': 'Article', headline: article.headline, description: decode(description),
      url, inLanguage: lang, mainEntityOfPage: url, image: image.url,
      datePublished: article.date, author: organization, publisher
    };
  }
  if (schema) {
    const data = JSON.stringify({ '@context': 'https://schema.org', ...schema }).replaceAll('<', '\\u003c');
    links.push(`<script type="application/ld+json">${data}</script>`);
  }
  return '  ' + links.join('\n  ');
}

export function writeSearchFiles({ root, pages, site }) {
  const urls = Object.values(pages).flatMap(page => Object.values(addresses(site, page)));
  if (new Set(urls).size !== urls.length) throw Error('Duplicate canonical URL in sitemap');
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(url => `  <url><loc>${escape(url)}</loc></url>`),
    '</urlset>', ''
  ];
  writeFileSync(new URL('sitemap.xml', root), sitemap.join('\n'));
  writeFileSync(new URL('robots.txt', root), 'User-agent: *\nAllow: /\n\nSitemap: ' + new URL('sitemap.xml', site).href + '\n');
}
