// Builds the home page: templates/index.html with the products drawn in, using the same
// functions the browser uses (public/js/render.js). The rows also go into the page as JSON,
// so the browser needs no second request for them.
import { readFile } from 'node:fs/promises';
import { fromApi, featuredOf, tabsOf, visible, featureHTML, tabsHTML, cardsHTML, catsHTML, brandsHTML, thumbsHTML } from '../public/js/render.js';

// Read once, on the first request.
let template;
const getTemplate = () => (template ??= readFile(new URL('../templates/index.html', import.meta.url), 'utf8'));

// rows: product rows from the database, or null if they couldn't be read. Then the page goes out
// without products and the browser fetches them from /api/products itself, as it used to.
export async function renderPage(rows) {
  const P = (rows || []).map(fromApi);
  const f = featuredOf(P);
  const tabs = tabsOf(P);
  const parts = {
    feature: featureHTML(f),
    tabs: tabsHTML(tabs, 'All'),
    // The home page with nothing chosen, as app.js's draw() shows it.
    grid: cardsHTML(P, visible(P, f, { browsing: true })),
    footCats: catsHTML(tabs),
    footBrands: brandsHTML(P),
    thumbs: P.length ? thumbsHTML(P) : '',
    // "<" is escaped so no product text can end the script element early.
    data: rows ? `<script type="application/json" id="products-data">${JSON.stringify(rows).replace(/</g, '\\u003c')}</script>` : '',
  };
  return (await getTemplate()).replace(/<!--@(\w+)-->/g, (m, name) => parts[name] ?? m);
}
