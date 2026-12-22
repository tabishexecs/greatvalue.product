# GreatValue.Products

A short list of things worth what they cost, picked by a person. Hosted on Vercel; products live in a Neon Postgres database.

## How it fits together

```
public/            The website, served as-is (no build step)
  index.html       Page structure
  css/site.css     All styles
  js/app.js        Search, tabs, cards; loads products from /api/products
  fonts/  images/  Fonts, logo, and product photos (images/products/)
api/products.js    Reads published products from the database
db/schema.sql      The products table
db/products.json   Starting product list, loaded by the seed script
scripts/seed.mjs   Creates the table and loads db/products.json
```

The database (`greatvalue-db`, Neon Free plan) was created through Vercel's Neon integration, so Vercel sets `DATABASE_URL` for the site automatically. The API response is cached for 5 minutes, so edits show up on the site within a few minutes.

## Editing products

Open the database from Vercel: **Storage → greatvalue-db → Open in Neon → Tables → products**. You can edit cells, add rows, and delete rows there.

| Column | What it is |
| --- | --- |
| `slug` | Short unique id, e.g. `lamy-safari` |
| `name`, `kind`, `category` | Name, type (e.g. "Fountain pen"), and tab (Desk, Kitchen, Carry, or a new one) |
| `note` | One short line for the card, about 30 characters |
| `why` | Longer text, shown when the product is featured |
| `price_inr` | Price in rupees, whole number |
| `image` | Photo path, e.g. `/images/products/trimax.jpg`. New photos go in `public/images/products/` |
| `url` | Shop or affiliate link. Without one, the arrow is not clickable |
| `image_inset` | Tick for tightly cropped photos, so they show a little smaller |
| `featured` | The big pick at the top. Only one product can have it |
| `position` | Order on the page, lowest first |
| `published` | Untick to hide a product without deleting it |

## For developers

```sh
npm install
npx vercel link            # once, to connect this folder to the Vercel project
npx vercel env pull .env.local
npm run db:seed            # create the table and load db/products.json (safe to re-run)
npx vercel dev             # run locally with the API
```

`npm run db:seed` only adds products whose `slug` isn't in the table yet. It never changes or deletes existing rows, so edits made in Neon are safe.

## Fonts

- Geist Pixel Square, © The Geist Pixel Project Authors, [SIL Open Font License 1.1](https://openfontlicense.org)
- Timeless Sans, © Timeless Ventures Private Limited, [Timeless Free Font License](https://timeless.co/type/license)
