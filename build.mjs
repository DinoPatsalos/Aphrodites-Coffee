// Builds the site into dist/. No dependencies: run `node build.mjs`.
// SITE_URL is supplied by GitHub Pages during deployment, so links are right
// on both the temporary github.io address and the final custom domain.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { site, hero, products, reviews, gallery, about } from './content.mjs';

const root = import.meta.dirname;
const dist = join(root, 'dist');
const siteUrl = (process.env.SITE_URL || 'http://localhost:8080').replace(/\/+$/, '');
const base = new URL(siteUrl).pathname.replace(/\/+$/, '') + '/';
const isPreview = !!process.env.SITE_URL && new URL(siteUrl).hostname.endsWith('github.io');
const legal = JSON.parse(readFileSync(join(root, 'legal.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const url = (path = '') => base + path;
const img = (name) => url(`images/${name}`);
const price = (p) => `ZAR ${p.price.toFixed(2)}`;
const wa = `https://wa.me/${site.whatsapp}`;
const waProduct = (p) =>
  `${wa}?text=${encodeURIComponent(`Hi, I’m interested in this product:\n\n*${p.name}*\nPrice: ${price(p)}\nCode: ${p.sku}\n\nIs it available?`)}`;

const icon = (body) =>
  `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  back: icon('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
  menu: icon('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  instagram: icon('<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>'),
  facebook: icon('<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'),
};

function page({ path, title, description, ogImage = 'hero-og.jpg', dark = false, noindex = false, jsonLd, body }) {
  const canonical = `${siteUrl}/${path}`;
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex || isPreview ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${siteUrl}/images/${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${dark ? '#451a03' : '#ffffff'}">
<link rel="icon" href="${url('favicon.ico')}">
<link rel="preload" href="${url('fonts/ultra.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url('style.css')}">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav${dark ? ' dark' : ''}">
  <div class="wrap">
    <a class="brand" href="${url()}">${esc(site.name)}</a>
    <nav class="links" aria-label="Main"><a href="${url('#gallery')}">Gallery</a><a href="${url('#testimonials')}">Reviews</a></nav>
    <a class="btn primary small cta" href="${wa}">WhatsApp Us</a>
    <details class="menu">
      <summary aria-label="Menu">${icons.menu}</summary>
      <nav aria-label="Mobile"><a href="${url('#gallery')}">Gallery</a><a href="${url('#testimonials')}">Reviews</a><a class="btn primary" href="${wa}">WhatsApp Us</a></nav>
    </details>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="dark">
  <div class="wrap">
    <p class="brand">${esc(site.name)}</p>
    <p>${esc(site.address)}</p>
    <p><a href="mailto:${site.email}">${site.email}</a></p>
    <nav aria-label="Legal"><a href="${url('legal/terms/')}">Terms</a><a href="${url('legal/privacy/')}">Privacy</a></nav>
    <p class="copyright">© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</p>
  </div>
</footer>
<script src="${url('site.js')}" defer></script>
</body>
</html>
`;
}

const card = (p) => `<article class="card product">
  <a class="thumb" href="${url(`products/${p.slug}/`)}" tabindex="-1" aria-hidden="true"><img src="${img(`${p.image}-thumb.webp`)}" alt="" width="560" height="560" loading="lazy">${p.inStock ? '' : '<span class="badge">Out of stock</span>'}</a>
  <div>
    <h3>${esc(p.name)}</h3>
    <p class="price">${price(p)}</p>
    <p class="actions"><a class="btn primary small" href="${esc(waProduct(p))}">Enquire on WhatsApp</a><a class="btn ghost small" href="${url(`products/${p.slug}/`)}">View details</a></p>
    <p class="clamp">${esc(p.description.join(' '))}</p>
  </div>
</article>`;

const files = {};

files['index.html'] = page({
  path: '',
  title: site.name,
  description: site.description,
  dark: true,
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `${siteUrl}/#business`,
    name: site.name,
    alternateName: "Aphrodite's Coffee Roastery",
    description: `${about.paragraphs[0]} ${site.description}`,
    slogan: 'Coffees of Distinction!',
    foundingDate: '2021',
    founder: { '@type': 'Person', name: 'Nick Patsalos' },
    areaServed: { '@type': 'Country', name: 'South Africa' },
    url: `${siteUrl}/`,
    image: `${siteUrl}/images/hero-og.jpg`,
    logo: `${siteUrl}/images/logo.webp`,
    email: site.email,
    telephone: `+${site.whatsapp}`,
    address: { '@type': 'PostalAddress', streetAddress: '313 Cape Road, Newton Park', addressLocality: 'Gqeberha', addressRegion: 'Eastern Cape', postalCode: '6045', addressCountry: 'ZA' },
    sameAs: [site.instagram, site.facebook],
  },
  body: `<section class="hero dark"><div class="wrap">
  <div class="copy">
    <p class="eyebrow">${esc(hero.eyebrow)}</p>
    <h1>${esc(hero.title)}</h1>
    <p class="lead">${esc(hero.text)}</p>
    <a class="btn primary large" href="${wa}">Contact Us via WhatsApp</a>
  </div>
  <figure><img src="${img('hero.webp')}" alt="Two glasses of espresso under an espresso machine" width="1000" height="1000" fetchpriority="high"><figcaption>${esc(hero.caption)}</figcaption></figure>
</div></section>
<section id="products"><div class="wrap">
  <h2 class="center">Our Roasted Coffees</h2>
  <div class="grid two">${products.map(card).join('\n')}</div>
</div></section>
<section id="testimonials"><div class="wrap">
  <h2 class="center">What our customers say...</h2>
  <div class="grid two">${reviews
    .map((r) => `<figure class="card review"><img src="${img(`${r.image}.webp`)}" alt="" width="240" height="240" loading="lazy"><div><blockquote>“${esc(r.text)}”</blockquote><figcaption>${esc(r.name)}</figcaption></div></figure>`)
    .join('\n')}</div>
</div></section>
<section id="gallery"><div class="wrap">
  <h2 class="center">Photo gallery</h2>
  <div class="grid photos">${gallery
    .map((g) => `<a href="${img(`${g.image}.webp`)}" data-photo><img src="${img(`${g.image}-thumb.webp`)}" alt="${esc(g.alt)}" width="640" height="640" loading="lazy"></a>`)
    .join('\n')}</div>
</div></section>
<section id="about"><div class="wrap">
  <h2>${esc(about.heading)}</h2>
  <div class="card about">
    <div class="about-head"><img src="${img('logo.webp')}" alt="Aphrodite's Coffee logo" width="400" height="400" loading="lazy"><h3>${esc(about.title)}</h3><p>${esc(about.tagline)}</p></div>
    <div class="prose">${about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n')}</div>
  </div>
</div></section>
<section class="social"><div class="wrap">
  <a class="btn secondary" href="${site.instagram}" target="_blank" rel="noopener">${icons.instagram}Instagram</a>
  <a class="btn secondary" href="${site.facebook}" target="_blank" rel="noopener">${icons.facebook}Facebook</a>
</div></section>
<dialog id="lightbox" aria-label="Photo"><button type="button" aria-label="Close">×</button><img alt=""></dialog>`,
});

for (const p of products) {
  const path = `products/${p.slug}/`;
  const summary = p.description.join(' ');
  files[`${path}index.html`] = page({
    path,
    title: `${p.name} | ${site.name}`,
    description: summary.length > 155 ? summary.slice(0, 154).replace(/\s+\S*$/, '') + '…' : summary,
    ogImage: `${p.image}-og.jpg`,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      sku: p.sku,
      image: `${siteUrl}/images/${p.image}-og.jpg`,
      description: summary,
      brand: { '@type': 'Brand', name: site.name },
      offers: { '@type': 'Offer', url: `${siteUrl}/${path}`, price: p.price.toFixed(2), priceCurrency: 'ZAR', availability: `https://schema.org/${p.inStock ? 'InStock' : 'OutOfStock'}`, seller: { '@type': 'Organization', '@id': `${siteUrl}/#business`, name: site.name, url: `${siteUrl}/` } },
    }, {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [['Home', ''], ['Products', '#products'], [p.name, path]].map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${siteUrl}/${to}` })),
    }],
    body: `<div class="wrap detail-wrap">
  <a class="back" href="${url('#products')}"><span>${icons.back}</span>Browse products</a>
  <div class="detail">
    <img src="${img(`${p.image}.webp`)}" alt="${esc(p.name)}" width="1000" height="1000">
    <div>
      <h1>${esc(p.name)}</h1>
      <p class="price">${price(p)}${p.inStock ? '' : ' <span class="badge">Out of stock</span>'}</p>
      <a class="btn primary" href="${esc(waProduct(p))}" target="_blank" rel="noopener">Enquire on WhatsApp</a>
      <div class="prose">${p.description.map((d) => `<p>${esc(d)}</p>`).join('\n')}</div>
    </div>
  </div>
</div>
<section class="more"><div class="wrap">
  <h2>Explore more products</h2>
  <div class="grid two">${products.filter((o) => o !== p).map(card).join('\n')}</div>
</div></section>`,
  });

  if (p.oldPath) {
    const to = `${siteUrl}/${path}`;
    files[`${p.oldPath}/index.html`] = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(p.name)}</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><a href="${to}">${esc(p.name)}</a></html>\n`;
  }
}

for (const [key, title] of [['terms', 'Terms of Service'], ['privacy', 'Privacy Policy']]) {
  files[`legal/${key}/index.html`] = page({
    path: `legal/${key}/`,
    title: `${title} | ${site.name}`,
    description: `${title} for ${site.name}.`,
    body: `<div class="wrap legal prose"><h1>${title}</h1>
${legal[key].map((s) => `<h2>${esc(s.heading)}</h2>\n${s.text.map((t) => `<p>${esc(t).replaceAll(site.email, `<a href="mailto:${site.email}">${site.email}</a>`)}</p>`).join('\n')}`).join('\n')}
<p><a href="${url()}">Back to site</a></p></div>`,
  });
}

files['404.html'] = page({
  path: '404.html',
  title: `Page not found | ${site.name}`,
  description: 'Page not found.',
  noindex: true,
  body: `<div class="wrap legal"><h1>Page not found</h1><p>Sorry, that page doesn’t exist.</p><p><a class="btn primary" href="${url()}">Back to site</a></p></div>`,
});

const pages = ['', ...products.map((p) => `products/${p.slug}/`), 'legal/terms/', 'legal/privacy/'];
files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${siteUrl}/${p}</loc></url>`).join('\n')}\n</urlset>\n`;
files['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

rmSync(dist, { recursive: true, force: true });
cpSync(join(root, 'static'), dist, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  const out = join(dist, name);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, content);
}
console.log(`Built ${Object.keys(files).length} files for ${siteUrl}`);
