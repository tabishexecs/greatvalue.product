# GreatValue.Products

A short list of things worth what they cost, picked by a person. Hosted on Vercel; products live in a Neon Postgres database and product photos in Vercel Blob.

## How it fits together

```
templates/index.html  Page structure; products are filled in before it is sent
public/               Served as-is (no build step)
  css/site.css        All styles
  js/render.js        Turns products into markup; used by both the server and the browser
  js/app.js           Search, tabs, cards, windows
  fonts/  images/     Fonts and logo
api/page.js           The home page (/), with products already in it
api/products.js       Published products as JSON, for when the page arrives without them
lib/                  The database query and the page builder, shared by the two above
db/schema.sql         The products table
db/products.json      Starting product list, loaded by the seed script
scripts/seed.mjs      Creates the table and loads db/products.json
```

The home page is built on each request (and cached, see below), so visitors see products as soon as the page appears, without waiting for a second request. If the database can't be reached, the page is sent without products and the browser asks `/api/products` itself.

The database (`greatvalue-db`, Neon Free plan) was created through Vercel's Neon integration, so Vercel sets `DATABASE_URL` for the site automatically. The page and the API response are cached for 5 minutes, so edits show up on the site within a few minutes.

## Editing products

Open the database from Vercel: **Storage → greatvalue-db → Open in Neon → Tables → products**. You can edit cells, add rows, and delete rows there.

| Column | What it is |
| --- | --- |
| `slug` | Short unique id, e.g. `lamy-safari` |
| `name`, `kind`, `category` | Name, type (e.g. "Fountain pen"), and tab (Desk, Kitchen, Carry, or a new one) |
| `brand` | The maker, e.g. "Casio". Shown on the card above the name and price |
| `note` | One short line, shown in the details window when there is no `why` |
| `why` | Longer text, shown when the product is featured |
| `price_inr` | Price in rupees, whole number |
| `image` | Photo address from Vercel Blob (see below) |
| `url` | **Required.** Shop or affiliate link, starting with `https://`. The arrow opens it in a new tab |
| `image_inset` | Tick for tightly cropped photos, so they show a little smaller |
| `featured` | The big pick at the top. Only one product can have it |
| `position` | Order on the page, lowest first |
| `published` | Untick to hide a product without deleting it |
| `specs` | Specifications in the details window, as `[["Weight", "150 g"], ...]`. See [Adding specifications](#adding-specifications) |
| `specs_source` | The maker's page the specifications came from |

### Shop links are required

The database won't save a product without a link that starts with `http://` or `https://`. Products added before this rule can stay without one, but the first time you edit such a product you'll need to add its link too. If Neon shows an error mentioning `products_url_required`, the link is missing or doesn't start with `https://`.

## Adding specifications

Type them into the product's `specs` column in Neon, as a list of label and value pairs, 4 to 7 rows:

```json
[["Weight", "150 g"], ["Battery life", "Up to 70 days"], ["Warranty", "2 years"]]
```

Take the values from the maker's own page and put that page's address in `specs_source`, so they can be checked later. Products without specifications show placeholder rows (Dimensions, Weight, Material, Warranty) with a dash.

In `db/products.json`, `npm run db:seed` only loads `specs` for products that also have a `specs_source`. Rows without one are samples for the local preview.

## Adding a photo

Photos are kept in Vercel Blob (`greatvalue-images`), not in the code, so adding one needs no redeploy.

1. In Vercel, open **Storage → greatvalue-images** and upload the photo, ideally into the `products/` folder.
2. Copy the file's URL. It looks like `https://….public.blob.vercel-storage.com/products/name.jpg`.
3. Paste it into the product's `image` column in Neon.

Photos on a white or plain background look best, since cards are white.

## For developers

```sh
npm install
npx vercel link            # once, to connect this folder to the Vercel project
npx vercel env pull .env.local
npm run db:seed            # create the table and load db/products.json (safe to re-run)
npx vercel dev             # run locally with the API
npm run serve              # or: preview at localhost:3000, reading the database (sample products if .env.local is missing)
```

`npm run db:seed` only adds products whose `slug` isn't in the table yet. It never changes or deletes existing rows, so edits made in Neon are safe.

## Fonts

- Switzer, © Indian Type Foundry, [ITF Free Font License](https://www.fontshare.com/licenses/itf-ffl). The site's text font. The licence allows serving it on your own site but not putting the file anywhere the public can download it, and this repository is public. So the file lives in the Vercel Blob store (`https://icmpxvtmfldulkaw.public.blob.vercel-storage.com/fonts/Switzer-Variable.woff2`) and **must not be committed here**. To replace it, download it from [Fontshare](https://www.fontshare.com/fonts/switzer) and upload it to the same path.
- Geist, © Vercel, [SIL Open Font License 1.1](https://openfontlicense.org). In `public/fonts/`, used only for the rupee sign, which Switzer lacks. The `g.` logo is also drawn from Geist's lowercase g.
