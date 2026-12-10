-- Stryker Emergency Care gift store catalog + multi-line orders.
-- Same Supabase project as other stores; syk_ec_gifts_* never touch syk_gifts_* / ra_*.
-- Run in the SQL editor (or via apply_migration) before placing a test order.

CREATE TABLE IF NOT EXISTS syk_ec_gifts_products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  sku TEXT UNIQUE NOT NULL,
  -- Vendor item # for export/reporting only (hidden on the storefront).
  item_number TEXT,
  price NUMERIC(10, 2) NOT NULL,
  -- Size upcharges from the catalog sheet, e.g. {"2XL": 72, "3XL": 74}
  price_by_size JSONB,
  image_url TEXT,
  -- Empty/null = no size picker on the product modal.
  available_sizes TEXT[],
  size_chart_url TEXT,
  -- Optional color variants: [{"name":"Black","sku":"...","image_url":"..."}]
  available_colors JSONB,
  sort_order INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_syk_ec_gifts_products_active ON syk_ec_gifts_products(active);
CREATE INDEX IF NOT EXISTS idx_syk_ec_gifts_products_sort ON syk_ec_gifts_products(sort_order);

ALTER TABLE syk_ec_gifts_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "syk_ec_gifts_products are viewable by everyone" ON syk_ec_gifts_products;
CREATE POLICY "syk_ec_gifts_products are viewable by everyone"
  ON syk_ec_gifts_products FOR SELECT
  USING (true);

-- Order header: one row per shopper submission (multi-item cart).
CREATE TABLE IF NOT EXISTS syk_ec_gifts_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  -- Legal name matching the delivery address (often first + last).
  shipping_name TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_address2 TEXT,
  shipping_city TEXT NOT NULL,
  -- Nullable: not all countries use a state/province.
  shipping_state TEXT,
  shipping_zip TEXT NOT NULL,
  shipping_country TEXT NOT NULL DEFAULT 'USA',
  shipping_phone TEXT NOT NULL,
  shipping_email TEXT NOT NULL,
  -- home vs business changes B2C/B2B treatment for carriers.
  address_type TEXT NOT NULL CHECK (address_type IN ('home', 'business')),
  -- Required in the UI when address_type = business.
  vat_eori TEXT,
  -- Product retail total only; shipping/duty are not charged against the $100 budget.
  budget_limit NUMERIC(10, 2) NOT NULL DEFAULT 100.00,
  order_total NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_syk_ec_gifts_orders_order_number ON syk_ec_gifts_orders(order_number);
-- One store order per email (emails are stored lowercase).
-- Test account josh.rakosky@proforma.com is excluded so it can reorder freely.
CREATE UNIQUE INDEX IF NOT EXISTS idx_syk_ec_gifts_orders_one_per_email
  ON syk_ec_gifts_orders (email)
  WHERE email <> 'josh.rakosky@proforma.com';
CREATE INDEX IF NOT EXISTS idx_syk_ec_gifts_orders_created_at ON syk_ec_gifts_orders(created_at);

ALTER TABLE syk_ec_gifts_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "syk_ec_gifts_orders are insertable" ON syk_ec_gifts_orders;
CREATE POLICY "syk_ec_gifts_orders are insertable"
  ON syk_ec_gifts_orders FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "syk_ec_gifts_orders are viewable by everyone" ON syk_ec_gifts_orders;
CREATE POLICY "syk_ec_gifts_orders are viewable by everyone"
  ON syk_ec_gifts_orders FOR SELECT
  USING (true);

-- Allow cleanup if line-item insert fails after the header insert.
DROP POLICY IF EXISTS "syk_ec_gifts_orders are deletable" ON syk_ec_gifts_orders;
CREATE POLICY "syk_ec_gifts_orders are deletable"
  ON syk_ec_gifts_orders FOR DELETE
  USING (true);

-- Line items for the multi-product cart.
CREATE TABLE IF NOT EXISTS syk_ec_gifts_order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES syk_ec_gifts_orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES syk_ec_gifts_products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  sku TEXT NOT NULL,
  item_number TEXT,
  color TEXT,
  size TEXT,
  unit_price NUMERIC(10, 2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_syk_ec_gifts_order_items_order_id ON syk_ec_gifts_order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_syk_ec_gifts_order_items_sku ON syk_ec_gifts_order_items(sku);

ALTER TABLE syk_ec_gifts_order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "syk_ec_gifts_order_items are insertable" ON syk_ec_gifts_order_items;
CREATE POLICY "syk_ec_gifts_order_items are insertable"
  ON syk_ec_gifts_order_items FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "syk_ec_gifts_order_items are viewable by everyone" ON syk_ec_gifts_order_items;
CREATE POLICY "syk_ec_gifts_order_items are viewable by everyone"
  ON syk_ec_gifts_order_items FOR SELECT
  USING (true);
