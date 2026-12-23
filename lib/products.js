// The published products, featured pick first. Used by api/products.js and api/page.js.
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export const getProducts = () => sql`
  SELECT slug, name, brand, note, kind, category, price_inr, why, image, url, image_inset, featured, specs
  FROM products
  WHERE published
  ORDER BY featured DESC, position, name`;

// Vercel's CDN keeps a copy for 5 minutes, then refreshes it in the background,
// so visitors rarely wait on the database. Edits show up within a few minutes.
export const CACHE = 'public, s-maxage=300, stale-while-revalidate=86400';
