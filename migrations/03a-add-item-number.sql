-- Vendor item # for backend export only (not shown on the storefront).

ALTER TABLE syk_ec_gifts_products
  ADD COLUMN IF NOT EXISTS item_number TEXT;

ALTER TABLE syk_ec_gifts_order_items
  ADD COLUMN IF NOT EXISTS item_number TEXT;

CREATE INDEX IF NOT EXISTS idx_syk_ec_gifts_products_item_number
  ON syk_ec_gifts_products(item_number);
