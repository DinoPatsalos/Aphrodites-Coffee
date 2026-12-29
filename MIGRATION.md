# Moving from aphrodites-coffee.com to aphrodites.coffee

Until the domain is connected, every page on the github.io address is marked `noindex`, so it cannot compete with the
current site in search. The marker disappears automatically when the site is rebuilt on the custom domain.

## Before the switch
- [ ] Buy `aphrodites.coffee`.
- [ ] Get control of `aphrodites-coffee.com`, or written agreement from the provider to forward it. Keep it registered.
- [ ] Verify the current site in Google Search Console and Bing Webmaster Tools. Save the last 12 months of queries and pages.
- [ ] Do not cancel the current service.

## Switch day
- [ ] Verify the domain in GitHub account settings (Pages), set it on the repo, add the DNS records, enable "Enforce HTTPS".
- [ ] Re-run the deploy workflow. Check pages have no `noindex`, and that canonicals and the sitemap say `aphrodites.coffee`.
- [ ] Turn on permanent (301/308) redirects from the old domain, page to page:

| Old | New |
| --- | --- |
| `/` | `https://aphrodites.coffee/` |
| `/products/new-product` | `/products/tsitsikamma-forest/` |
| `/products/new-product-2` | `/products/sardinia-bay-sunset/` |
| `/products/cmxiv0hx600007mypgwag1oxu` | `/products/namaqualand/` |
| `/legal/terms` | `/legal/terms/` |
| `/legal/privacy` | `/legal/privacy/` |

If only path-preserving forwarding is available, that works too: the new site forwards the old product paths itself.

- [ ] Verify the new domain in Search Console and Bing, and submit `https://aphrodites.coffee/sitemap.xml`.
- [ ] Set up `/admin` again on each device: browsers store the access key per web address.
- [ ] Add `https://aphrodites.coffee/google-feed.xml` in Google Merchant Center (see README).
- [ ] Use Search Console's Change of Address tool (needs both domains verified and the redirects live).
- [ ] Update the link on Google Business Profile, Instagram, Facebook, WhatsApp Business and any directories.

## Afterwards
- [ ] Weekly for 8 weeks: check Search Console for indexing errors, 404s and clicks. Some movement is normal.
- [ ] Keep the old domain and its redirects for at least a year, ideally permanently.

## If something goes wrong
| Symptom | Likely cause and fix |
| --- | --- |
| New pages not in Google | `noindex` still present: re-run the deploy workflow, then request indexing |
| Both domains in results after weeks | Redirects missing or temporary (302/307): make them 301/308 |
| Old links give errors | Path missing from the redirect table: add it |
| Assistants quote old details | An outdated profile or directory: correct it at the source |
| Clicks fall sharply and stay down | Compare with the saved Search Console data to find the lost pages or queries |
