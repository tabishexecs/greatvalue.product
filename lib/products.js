// The published products, featured pick first. Used by api/products.js and api/page.js.
import { neon } from '@neondatabase/serverless';
import { isAmazon } from '../public/js/render.js';

const sql = neon(process.env.DATABASE_URL);

// image_credit is read through to_jsonb so the page still works before that column has been added (db/schema.sql).
// Typed-in prices of products that link to Amazon stay out of the page and the API (see isAmazon in render.js).
export const getProducts = async () => (await sql`
  SELECT slug, name, brand, note, kind, category, price_inr, why, image, url, image_inset, featured, specs,
         to_jsonb(products)->'image_credit' AS image_credit
  FROM products
  WHERE published
  ORDER BY featured DESC, position, name`).map(r => (isAmazon(r.url) ? { ...r, price_inr: null } : r));

// Vercel's CDN keeps a copy for 5 minutes, then refreshes it in the background,
// so visitors rarely wait on the database. Edits show up within a few minutes.
export const CACHE = 'public, s-maxage=300, stale-while-revalidate=86400';
