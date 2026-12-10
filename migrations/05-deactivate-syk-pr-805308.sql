-- Retire Kodiak Bluetooth Speaker from the live catalog.
UPDATE syk_ec_gifts_products
SET active = false
WHERE sku = 'SYK-PR-805308';
