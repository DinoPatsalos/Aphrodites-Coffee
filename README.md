# Aphrodite's Coffee website

Static site on GitHub Pages. Every push to `main`, and every save in `/admin`, republishes it in about a minute.

| What | Where |
| --- | --- |
| Products: prices, stock, photos, text | `/admin` on the website (stored in `products.json`) |
| Reviews, about text, contact details, delivery wording | `content.mjs` |
| Terms and privacy text | `legal.json` |
| Look and layout | `static/style.css`, `build.mjs` |
| Admin page | `admin.html`, `static/admin/` |

Run `git pull` before editing files on a computer: `/admin` saves straight to GitHub.

## Admin

GitHub is the back end. Each device is set up once with a GitHub fine-grained access key (this repository only,
Contents: read and write), which is encrypted with the owner's password and kept in that browser. Nobody can change
products without a key, even though the page's address and code are public.

- **Forgotten password or expired key:** choose "Set up again" and use a new key.
- **Lost device:** delete its key at GitHub → Settings → Developer settings → Fine-grained tokens. Use one key per device.
- **Undo a change:** every save is a commit, so the old version is in the repository history.

A mistake in the product data stops the build and leaves the live site as it was.

## Products

`products.json` fields: `id` (never change it; Google uses it), `slug`, `title`, `description`, `price_zar`, `image_url`,
`category`, `in_stock`, plus optional `roast`, `notes` and `colour`. Each image needs a `-thumb` version beside it; `/admin`
makes both.

## Google product feed

`/google-feed.xml` is rebuilt with every change. In Merchant Center, verify the website, then add the feed as a scheduled
fetch. Google generally expects shoppers to be able to buy on the website for online listings, and this site has no
checkout, so use the free local listings add-on with the Google Business Profile. That also needs store inventory data.

## Preview locally

Needs Node 22+: run `node build.mjs`, then `npx serve dist -l 8080` and open http://localhost:8080.
