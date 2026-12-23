# Aphrodite's Coffee website

Static site, hosted on GitHub Pages. Pushing to `main` publishes it automatically.

| What | Where |
| --- | --- |
| Prices, stock, coffees, reviews, about text, contact details | `content.mjs` |
| Terms and privacy text | `legal.json` |
| Photos | `static/images/` |
| Look and layout | `static/style.css`, `build.mjs` |

**Mark a coffee out of stock:** set `inStock: false` in `content.mjs`.

**Add a coffee:** copy a product block in `content.mjs`, give it a new `slug` and `sku`, remove `oldPath`, and add
three images to `static/images/`: `<image>.webp` (1000×1000), `<image>-thumb.webp` (560×560), `<image>-og.jpg` (1200×630).

**Preview locally** (needs Node 22+): run `node build.mjs`, then `npx serve dist -l 8080` and open http://localhost:8080.

After changing the custom domain in the Pages settings, re-run the "Deploy to GitHub Pages" workflow so links and the
sitemap use the new address.
