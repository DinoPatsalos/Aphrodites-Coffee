// Builds the site into dist/. No dependencies: run `node build.mjs`.
// SITE_URL is supplied by GitHub Pages during deployment, so links are right
// on both the temporary github.io address and the final custom domain.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { site, hero, delivery, howToOrder, oldProductPaths, reviews, guides, about } from './content.mjs';
import { catalogueErrors } from './static/admin/validate.js';

const root = import.meta.dirname;
const dist = join(root, 'dist');
const siteUrl = (process.env.SITE_URL || 'http://localhost:8080').replace(/\/+$/, '');
const base = new URL(siteUrl).pathname.replace(/\/+$/, '') + '/';
const isPreview = !!process.env.SITE_URL && new URL(siteUrl).hostname.endsWith('github.io');
const readJson = (name) => JSON.parse(readFileSync(join(root, name), 'utf8'));
const legal = readJson('legal.json');
const products = readJson('products.json');

const thumbOf = (imageUrl) => imageUrl.replace(/(\.\w+)$/, '-thumb$1');

// A mistake in the product data stops the build, leaving the live site as it was.
const problems = catalogueErrors(products);
for (const p of products) for (const f of [p.image_url, thumbOf(String(p.image_url))]) if (!existsSync(join(root, 'static', String(f)))) problems.push(`${p.title}: missing image ${f}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

// In-stock products first, otherwise in the order they were added.
const catalogue = [...products].sort((a, b) => b.in_stock - a.in_stock);
const categories = [...new Set(products.map((p) => p.category))];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const url = (path = '') => base + path;
const abs = (path = '') => `${siteUrl}/${path}`;
const asset = (path) => path.replace(/^\//, '');
const pagePath = (p) => `products/${p.slug}/`;
const price = (p) => `R${p.price_zar.toFixed(2)}`;
const oneLine = (s) => s.replace(/\s+/g, ' ').trim();
const shorten = (s, max) => (s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…');

const wa = `https://wa.me/${site.whatsapp}`;
const waCatalogue = `https://wa.me/c/${site.whatsapp}`;
const message = (p) =>
  `Hi, I’m interested in this product:\n\n*${p.title}*\nPrice: ${price(p)}\nCode: ${p.id}\n${abs(pagePath(p))}\n\n${p.in_stock ? 'I would like to order:' : 'When will it be back in stock?'}`;
const waProduct = (p) => `${wa}?text=${encodeURIComponent(message(p))}`;
const mailProduct = (p) => `mailto:${site.email}?subject=${encodeURIComponent(`Enquiry: ${p.title}`)}&body=${encodeURIComponent(message(p))}`;

// White text sits on each product's colour, so darken it until it is readable (WCAG 4.5:1).
function tint(hex = '#6b3a1e') {
  let rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const contrast = () => {
    const [r, g, b] = rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
  };
  while (contrast() < 5.5) rgb = rgb.map((v) => Math.floor(v * 0.94));
  return `rgb(${rgb.join(' ')})`;
}

const waIcon =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300c-.2.300-.9.900-.9 2.200s1 2.500 1.100 2.700c.1.200 1.900 2.900 4.600 4 1.700.7 2.400.8 3.200.7.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.600-.3z"/></svg>';

const business = {
  '@type': 'Store',
  '@id': `${siteUrl}/#business`,
  name: site.name,
  alternateName: ["Aphrodite's Coffee Roastery", "Aphrodite's Coffee Roasters"],
  description: `${about.paragraphs[0]} ${site.description}`,
  slogan: 'Coffees of Distinction!',
  foundingDate: '2021',
  founder: { '@type': 'Person', name: 'Nick Patsalos' },
  areaServed: { '@type': 'Country', name: 'South Africa' },
  url: abs(),
  image: abs('images/hero-og.jpg'),
  logo: abs('images/logo.webp'),
  email: site.email,
  telephone: `+${site.whatsapp}`,
  address: { '@type': 'PostalAddress', streetAddress: '313 Cape Road, Newton Park', addressLocality: 'Gqeberha', addressRegion: 'Eastern Cape', postalCode: '6045', addressCountry: 'ZA' },
  sameAs: [site.instagram, site.facebook, site.google],
};
const breadcrumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

function page({ path, title, description, ogImage = 'images/hero-og.jpg', noindex = false, graph, body }) {
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex || isPreview ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(path)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${abs(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${url('favicon.ico')}" sizes="32x32">
<link rel="icon" href="${url('favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${url('apple-touch-icon.png')}">
<link rel="preload" href="${url('fonts/sofia-sans-extra-condensed.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url('style.css')}">
${graph ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="wordmark" href="${url()}">${esc(site.name)}</a>
  <nav aria-label="Main"><a href="${url('products/')}">Coffees</a><a class="wide" href="${url('#order')}">How to order</a><a class="wide" href="${url('#testimonials')}">Reviews</a><a class="wide" href="${url('#about')}">About</a></nav>
  <a class="btn wa" href="${wa}" aria-label="WhatsApp us">${waIcon}<span class="label">WhatsApp us</span></a>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="wrap">
  <p class="wordmark">${esc(site.name)}</p>
  <address>${esc(site.address)}<br><a href="mailto:${site.email}">${site.email}</a><br><a href="${wa}">WhatsApp us</a><br><a href="${waCatalogue}">WhatsApp catalogue</a></address>
  <ul><li><a href="${url('products/')}">Coffees</a></li><li><a href="${url('#order')}">How to order</a></li><li><a href="${url('#testimonials')}">Reviews</a></li><li><a href="${url('#about')}">About</a></li></ul>
  <ul><li><a href="${site.instagram}" target="_blank" rel="noopener">Instagram</a></li><li><a href="${site.facebook}" target="_blank" rel="noopener">Facebook</a></li><li><a href="${esc(site.google)}" target="_blank" rel="noopener">Google</a></li><li><a href="${url('legal/terms/')}">Terms</a></li><li><a href="${url('legal/privacy/')}">Privacy</a></li></ul>
  <p class="small">© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</p>
</div></footer>
<script src="${url('site.js')}" defer></script>
</body>
</html>
`;
}

const stockFlag = (p) => (p.in_stock ? '' : '<span class="flag">Out of stock</span>');
const noteLine = (p) => (p.notes?.length ? `<p class="notes">${p.notes.map(esc).join(', ')}</p>` : '');

const card = (p) => `<li class="card" data-category="${esc(p.category)}" data-stock="${p.in_stock}" style="--tint:${tint(p.colour)}">
  <a href="${url(pagePath(p))}">
    <img src="${url(asset(thumbOf(p.image_url)))}" alt="" width="700" height="700" loading="lazy">
    ${stockFlag(p)}
    <div><h3>${esc(p.title)}</h3>${noteLine(p)}<p class="price">${price(p)}</p></div>
  </a>
</li>`;

const files = {};

files['index.html'] = page({
  path: '',
  title: site.name,
  description: site.description,
  graph: [business],
  body: `<section class="hero"><div class="wrap">
  <h1>${esc(hero.title)}</h1>
  <div class="intro"><p>${esc(hero.text)}</p><a class="btn dark" href="${url('products/')}">See the coffees</a></div>
</div>
<div class="places" id="products">${catalogue
    .slice(0, 3)
    .map(
      (p) => `<a href="${url(pagePath(p))}" style="--tint:${tint(p.colour)}">
  <img src="${url(asset(p.image_url))}" alt="" width="1200" height="1200">
  ${stockFlag(p)}
  <div><h2>${esc(p.title)}</h2>${noteLine(p)}<p class="price">${price(p)}</p></div>
</a>`
    )
    .join('\n')}</div></section>

<section id="order" class="order"><img src="${url('images/beans.webp')}" alt="" width="2000" height="1325" loading="lazy"><div class="wrap">
  <h2>How to order</h2>
  <ol>${howToOrder.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
  <a class="btn wa" href="${wa}">${waIcon}Order on WhatsApp</a> <a class="also" href="${waCatalogue}">Browse our WhatsApp catalogue</a>
</div></section>

<section id="testimonials"><div class="wrap">
  <h2>What our customers say</h2>
  <div class="reviews">${reviews.map((r) => `<figure><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.name)}</figcaption></figure>`).join('\n')}</div>
  <a href="${esc(site.google)}" target="_blank" rel="noopener">Read or leave a review on Google</a>
</div></section>

<section id="about" class="about"><div class="wrap">
  <div class="side"><h2>${esc(about.heading)}</h2><img src="${url('images/logo.webp')}" alt="Aphrodite's Coffee, Coffees of Distinction" width="640" height="640" loading="lazy"></div>
  <div class="prose">${about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n')}</div>
</div></section>

<section id="gallery"><div class="wrap">
  <h2>Know your coffee</h2>
  <div class="guides">${guides
    .map((g) => `<a href="${url(`images/${g.image}.webp`)}" data-photo><img src="${url(`images/${g.image}.webp`)}" alt="${esc(g.alt)}" width="1024" height="1536" loading="lazy"><span>${esc(g.title)}</span></a>`)
    .join('\n')}</div>
</div></section>

<section id="social" class="social"><div class="wrap">
  <div><h2>Follow the roasts</h2>
  <p>We post when a fresh batch is ready.</p>
  <p class="links"><a class="btn dark" href="${site.facebook}" target="_blank" rel="noopener">Facebook</a><a class="btn dark" href="${site.instagram}" target="_blank" rel="noopener">Instagram</a></p></div>
  <div class="feed" data-page="${site.facebook}" hidden><button type="button" class="btn dark">Show our latest posts</button><p>Loads from Facebook, which may set its own cookies.</p></div>
</div></section>
<dialog id="lightbox" aria-label="Guide"><button type="button" aria-label="Close">×</button><img alt=""></dialog>`,
});

files['products/index.html'] = page({
  path: 'products/',
  title: `Our Roasted Coffees | ${site.name}`,
  description: `Freshly roasted 100% Arabica coffee by the kilogram: ${catalogue.map((p) => p.title).slice(0, 4).join(', ')}. Order on WhatsApp, with delivery across South Africa.`,
  graph: [
    breadcrumbs([['Home', ''], ['Coffees', 'products/']]),
    { '@type': 'ItemList', itemListElement: catalogue.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: abs(pagePath(p)) })) },
  ],
  body: `<div class="wrap catalogue">
  <h1>Our roasted coffees</h1>
  <form class="filters" hidden>
    ${categories.length > 1 ? `<fieldset><legend>Category</legend>${['', ...categories].map((c, i) => `<label><input type="radio" name="category" value="${esc(c)}"${i ? '' : ' checked'}><span>${esc(c || 'All')}</span></label>`).join('')}</fieldset>` : ''}
    <label class="only"><input type="checkbox" name="stock">In stock only</label>
  </form>
  <ul class="cards">${catalogue.map(card).join('\n')}</ul>
  <p class="none" role="status" hidden>No coffees match. Try another category or include out-of-stock coffees.</p>
  <p class="wa-cat">Prefer to browse in WhatsApp? <a href="${waCatalogue}">Open our WhatsApp catalogue</a></p>
</div>`,
});

for (const p of products) {
  const path = pagePath(p);
  const others = catalogue.filter((o) => o !== p).slice(0, 3);
  files[`${path}index.html`] = page({
    path,
    title: `${p.title} | ${site.name}`,
    description: shorten(oneLine(p.description), 155),
    ogImage: asset(p.image_url),
    graph: [
      {
        '@type': 'Product',
        name: p.title,
        sku: p.id,
        category: p.category,
        image: abs(asset(p.image_url)),
        description: oneLine(p.description),
        brand: { '@type': 'Brand', name: site.name },
        offers: {
          '@type': 'Offer',
          url: abs(path),
          price: p.price_zar.toFixed(2),
          priceCurrency: 'ZAR',
          itemCondition: 'https://schema.org/NewCondition',
          availability: `https://schema.org/${p.in_stock ? 'InStock' : 'OutOfStock'}`,
          seller: { '@type': 'Organization', '@id': `${siteUrl}/#business`, name: site.name, url: abs() },
        },
      },
      breadcrumbs([['Home', ''], ['Coffees', 'products/'], [p.title, path]]),
    ],
    body: `<article class="product" style="--tint:${tint(p.colour)}">
  <img src="${url(asset(p.image_url))}" alt="${esc(p.title)}" width="1200" height="1200" fetchpriority="high">
  <div class="info">
    <a class="back" href="${url('products/')}">All coffees</a>
    <h1>${esc(p.title)}</h1>
    ${noteLine(p)}
    <p class="price">${price(p)} ${stockFlag(p)}</p>
    <a class="btn wa" href="${esc(waProduct(p))}" target="_blank" rel="noopener">${waIcon}${p.in_stock ? 'Order on WhatsApp' : 'Enquire on WhatsApp'}</a>
    <p class="fallback">No WhatsApp? <a href="${esc(mailProduct(p))}">Email your order</a> to ${site.email}</p>
  </div>
</article>
<div class="wrap detail">
  <div class="prose">${p.description.split(/\n+/).filter((t) => t.trim()).map((t) => `<p>${esc(t)}</p>`).join('\n')}</div>
  <dl>${p.roast ? `<dt>Roast</dt><dd>${esc(p.roast)}</dd>` : ''}<dt>Category</dt><dd>${esc(p.category)}</dd><dt>Delivery</dt>${delivery.map((d) => `<dd>${esc(d)}</dd>`).join('')}</dl>
</div>
${others.length ? `<section class="wrap more"><h2>More coffees</h2><ul class="cards">${others.map(card).join('\n')}</ul></section>` : ''}`,
  });
}

for (const [oldPath, slug] of Object.entries(oldProductPaths)) {
  const to = abs(products.some((p) => p.slug === slug) ? `products/${slug}/` : 'products/');
  files[`${oldPath}/index.html`] = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(site.name)}</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><a href="${to}">Continue to ${esc(site.name)}</a></html>\n`;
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
  body: `<div class="wrap legal"><h1>Page not found</h1><p>That page doesn’t exist, or the coffee is no longer on our list.</p><a class="btn dark" href="${url('products/')}">See the coffees</a></div>`,
});

files['admin/index.html'] = readFileSync(join(root, 'admin.html'), 'utf8').replaceAll('{{base}}', url()).replaceAll('{{repo}}', site.repo).replaceAll('{{owner}}', site.repo.split('/')[0]);

// Google Merchant Center product feed (RSS 2.0). Control characters are not legal in XML.
const xml = (s) => esc(String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')).replaceAll('&#39;', '&apos;');
files['google-feed.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${xml(site.name)}</title>
<link>${xml(abs())}</link>
<description>${xml(site.description)}</description>
${products
  .map((p) =>
    [
      '<item>',
      ...Object.entries({
        id: p.id,
        title: p.title,
        description: p.description,
        link: abs(pagePath(p)),
        image_link: abs(asset(p.image_url)),
        price: `${p.price_zar.toFixed(2)} ZAR`,
        availability: p.in_stock ? 'in_stock' : 'out_of_stock',
        condition: 'new',
        brand: site.name,
        identifier_exists: 'no',
        product_type: p.category,
      }).map(([k, v]) => `<g:${k}>${xml(v)}</g:${k}>`),
      '</item>',
    ].join('\n')
  )
  .join('\n')}
</channel>
</rss>
`;

const pages = ['', 'products/', ...products.map(pagePath), 'legal/terms/', 'legal/privacy/'];
files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${abs(p)}</loc></url>`).join('\n')}\n</urlset>\n`;
files['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`;

// Empty the folder rather than delete it, so a preview server can stay open.
mkdirSync(dist, { recursive: true });
for (const name of readdirSync(dist)) rmSync(join(dist, name), { recursive: true, force: true });
cpSync(join(root, 'static'), dist, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  const out = join(dist, name);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, content);
}
console.log(`Built ${Object.keys(files).length} files, ${products.length} products, for ${siteUrl}`);
