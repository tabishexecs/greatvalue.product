// GET / (see vercel.json): the home page with the products already in it.
import { getProducts, CACHE } from '../lib/products.js';
import { renderPage } from '../lib/page.js';

export async function GET() {
  let rows = null;
  try {
    rows = await getProducts();
  } catch (err) {
    console.error('products query failed, sending the page without them', err);
  }
  return new Response(await renderPage(rows), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      // A page without products is never kept, so the next visitor gets a fresh try.
      'Cache-Control': rows ? CACHE : 'no-store',
    },
  });
}
