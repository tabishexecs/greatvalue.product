-- Products shown on the site. Safe to run more than once.
CREATE TABLE IF NOT EXISTS products (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug         text        NOT NULL UNIQUE,              -- short id, e.g. "mac-mini-m6"
  name         text        NOT NULL,
  note         text,                                     -- one short line for the card (~30 characters)
  kind         text        NOT NULL,                     -- e.g. "Laptop"
  category     text        NOT NULL,                     -- becomes a tab: Desk, Kitchen, Carry...
  price_inr    integer     NOT NULL CHECK (price_inr >= 0),
  why          text,                                     -- longer text, shown on the featured pick
  image        text,                                     -- e.g. "/images/products/mac-mini.jpg"
  url          text,                                     -- shop or affiliate link
  image_inset  boolean     NOT NULL DEFAULT false,       -- true for tightly cropped photos
  featured     boolean     NOT NULL DEFAULT false,       -- the big pick at the top
  position     integer     NOT NULL DEFAULT 0,           -- lower numbers show first
  published    boolean     NOT NULL DEFAULT true,        -- false hides it without deleting
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- Only one product can be featured at a time.
CREATE UNIQUE INDEX IF NOT EXISTS products_one_featured ON products (featured) WHERE featured;

-- Keep updated_at current on every edit.
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_touch ON products;
CREATE TRIGGER products_touch BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
