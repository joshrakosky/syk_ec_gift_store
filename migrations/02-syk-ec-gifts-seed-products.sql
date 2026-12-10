-- Placeholder catalog for Stryker gift store testing.
-- Swap with the real spreadsheet seed later (same columns / upsert on sku).
-- Images reuse existing /public/images assets until final art arrives.

INSERT INTO syk_ec_gifts_products (
  name, description, sku, price, price_by_size, image_url,
  available_sizes, size_chart_url, available_colors, sort_order, active
) VALUES
(
  'Cotton Stretch Polo',
  'Placeholder apparel — men''s cotton polo shirt.',
  'SYK-GIFT-POLO',
  45.00,
  '{"2XL": 48, "3XL": 50}'::jsonb,
  '/images/RA-AP-BB18400_DeepBlack.jpg',
  ARRAY['S', 'M', 'L', 'XL', '2XL', '3XL'],
  NULL,
  '[{"name":"Navy","sku":"SYK-GIFT-POLO-NVY","image_url":"/images/RA-AP-BB18400_DeepBlack.jpg"},{"name":"White","sku":"SYK-GIFT-POLO-WHT","image_url":"/images/RA-AP-BB18400_DeepBlack.jpg"}]'::jsonb,
  10,
  true
),
(
  'Fleece Hoodie',
  'Placeholder mid-layer hoodie.',
  'SYK-GIFT-HOODIE',
  55.00,
  '{"2XL": 58}'::jsonb,
  '/images/RA-AP-AT208_MediumGreyHeather.jpg',
  ARRAY['S', 'M', 'L', 'XL', '2XL'],
  NULL,
  '[{"name":"Grey Heather","sku":"SYK-GIFT-HOODIE-GRY","image_url":"/images/RA-AP-AT208_MediumGreyHeather.jpg"},{"name":"Black","sku":"SYK-GIFT-HOODIE-BLK","image_url":"/images/RA-AP-A572_Black.jpg"}]'::jsonb,
  20,
  true
),
(
  'Puffer Vest',
  'Placeholder insulated vest.',
  'SYK-GIFT-VEST',
  65.00,
  NULL,
  '/images/RA-AP-A572_Black.jpg',
  ARRAY['S', 'M', 'L', 'XL', '2XL'],
  NULL,
  '[{"name":"Black","sku":"SYK-GIFT-VEST-BLK","image_url":"/images/RA-AP-A572_Black.jpg"}]'::jsonb,
  30,
  true
),
(
  'Crewneck Sweater',
  'Placeholder knit sweater.',
  'SYK-GIFT-SWEATER',
  70.00,
  '{"2XL": 74}'::jsonb,
  '/images/RA-AP-BB18400_DeepBlack.jpg',
  ARRAY['S', 'M', 'L', 'XL', '2XL'],
  NULL,
  NULL,
  40,
  true
),
(
  'Softshell Jacket',
  'Placeholder outdoor jacket.',
  'SYK-GIFT-JACKET',
  85.00,
  NULL,
  '/images/RA-AP-AT209_MediumGreyHeather.jpg',
  ARRAY['S', 'M', 'L', 'XL', '2XL'],
  NULL,
  '[{"name":"Grey","sku":"SYK-GIFT-JACKET-GRY","image_url":"/images/RA-AP-AT209_MediumGreyHeather.jpg"}]'::jsonb,
  50,
  true
),
(
  'Street Backpack',
  'Placeholder 28L daypack.',
  'SYK-GIFT-BACKPACK',
  60.00,
  NULL,
  '/images/RA-AP-921422ODM_Blackout.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYK-GIFT-BACKPACK-BLK","image_url":"/images/RA-AP-921422ODM_Blackout.jpg"}]'::jsonb,
  60,
  true
),
(
  'Travel Duffel',
  'Placeholder soft-sided duffel.',
  'SYK-GIFT-DUFFEL',
  50.00,
  NULL,
  '/images/RA-AP-TMB200_Black.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYK-GIFT-DUFFEL-BLK","image_url":"/images/RA-AP-TMB200_Black.jpg"}]'::jsonb,
  70,
  true
),
(
  '12-Can Cooler',
  'Placeholder soft cooler tote.',
  'SYK-GIFT-COOLER',
  40.00,
  NULL,
  '/images/RA-AP-TMB600_Black.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYK-GIFT-COOLER-BLK","image_url":"/images/RA-AP-TMB600_Black.jpg"}]'::jsonb,
  80,
  true
),
(
  'Recycled Throw Blanket',
  'Placeholder home/travel blanket.',
  'SYK-GIFT-BLANKET',
  35.00,
  NULL,
  '/images/RA-AP-103073_Ivory.jpg',
  NULL,
  NULL,
  '[{"name":"Ivory","sku":"SYK-GIFT-BLANKET-IVY","image_url":"/images/RA-AP-103073_Ivory.jpg"}]'::jsonb,
  90,
  true
),
(
  'Performance Cap',
  'Placeholder adjustable cap.',
  'SYK-GIFT-CAP',
  25.00,
  NULL,
  '/images/RA-AP-A572_Black.jpg',
  NULL,
  NULL,
  '[{"name":"Black","sku":"SYK-GIFT-CAP-BLK","image_url":"/images/RA-AP-A572_Black.jpg"},{"name":"Navy","sku":"SYK-GIFT-CAP-NVY","image_url":"/images/RA-AP-BB18400_DeepBlack.jpg"}]'::jsonb,
  100,
  true
)
ON CONFLICT (sku) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  price_by_size = EXCLUDED.price_by_size,
  image_url = EXCLUDED.image_url,
  available_sizes = EXCLUDED.available_sizes,
  size_chart_url = EXCLUDED.size_chart_url,
  available_colors = EXCLUDED.available_colors,
  sort_order = EXCLUDED.sort_order,
  active = EXCLUDED.active;
