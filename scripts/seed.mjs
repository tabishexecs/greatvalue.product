// Creates the products table and loads db/products.json into it.
// Run with: npm run db:seed   (needs DATABASE_URL in .env.local; get it with `vercel env pull`)
// Existing products are updated by slug; nothing is deleted.
import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is missing. Run `vercel env pull .env.local` first.');
  process.exit(1);
}
const sql = neon(url);

const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
// Run one statement at a time. Semicolons inside a $$ ... $$ function body don't end a statement.
const statements = [];
let current = '', inBody = false;
for (const part of schema.replace(/--.*$/gm, '').split(/(\$\$|;)/)) {
  if (part === '$$') inBody = !inBody;
  if (part === ';' && !inBody) { statements.push(current.trim()); current = ''; continue; }
  current += part;
}
for (const s of statements.filter(Boolean)) await sql.query(s);

const products = JSON.parse(await readFile(new URL('../db/products.json', import.meta.url), 'utf8'));

// Only adds products whose slug isn't in the table yet: edits made in Neon are never overwritten.
// A product is only marked featured if nothing in the table is featured already.
const [{ has_featured }] = await sql`SELECT exists(SELECT 1 FROM products WHERE featured) AS has_featured`;
// Skip existing products up front: Postgres checks the link rule before it notices a duplicate slug.
const existing = new Set((await sql`SELECT slug FROM products`).map(r => r.slug));
const missing = products.filter(p => !existing.has(p.slug));
const noLink = missing.filter(p => !/^https?:\/\/\S+$/.test(p.url || ''));
if (noLink.length) {
  console.error(`These products need a shop link (url) in db/products.json first: ${noLink.map(p => p.slug).join(', ')}`);
  process.exit(1);
}
// Only specifications taken from a maker's page (they have a specs_source) go to the database.
// Rows without one are samples for the local preview.
const checkedSpecs = p => (p.specs_source && Array.isArray(p.specs) ? JSON.stringify(p.specs) : null);
let added = 0;
for (const p of missing) {
  const rows = await sql`
    INSERT INTO products (slug, name, brand, note, kind, category, price_inr, why, image, url, image_inset, featured, position, specs, specs_source, image_credit)
    VALUES (${p.slug}, ${p.name}, ${p.brand ?? null}, ${p.note}, ${p.kind}, ${p.category}, ${p.price_inr}, ${p.why},
            ${p.image}, ${p.url}, ${p.image_inset}, ${p.featured && !has_featured}, ${p.position},
            ${checkedSpecs(p)}::jsonb, ${checkedSpecs(p) ? p.specs_source : null},
            ${p.image_credit ? JSON.stringify(p.image_credit) : null}::jsonb)
    ON CONFLICT (slug) DO NOTHING
    RETURNING slug`;
  added += rows.length;
}

const [{ count }] = await sql`SELECT count(*)::int AS count FROM products`;
console.log(`Added ${added} new products. The table now has ${count}.`);
