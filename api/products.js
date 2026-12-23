// GET /api/products: the published products, featured pick first.
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export async function GET() {
  try {
    const rows = await sql`
      SELECT slug, name, note, kind, category, price_inr, why, image, url, image_inset, featured, specs
      FROM products
      WHERE published
      ORDER BY featured DESC, position, name`;
    return Response.json(rows, {
      // Vercel's CDN keeps a copy for 5 minutes, then refreshes it in the background,
      // so visitors rarely wait on the database. Edits show up within a few minutes.
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400' },
    });
  } catch (err) {
    console.error('products query failed', err);
    return Response.json({ error: 'Products are unavailable right now.' }, { status: 500 });
  }
}
