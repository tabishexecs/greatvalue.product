// GET /api/products: the published products, featured pick first.
// The home page already carries them (api/page.js); the browser asks here only if it doesn't.
import { getProducts, CACHE } from '../lib/products.js';

export async function GET() {
  try {
    return Response.json(await getProducts(), { headers: { 'Cache-Control': CACHE } });
  } catch (err) {
    console.error('products query failed', err);
    return Response.json({ error: 'Products are unavailable right now.' }, { status: 500 });
  }
}
