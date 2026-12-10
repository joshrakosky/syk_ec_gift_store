-- Invitees stay one-order-per-email; josh.rakosky@proforma.com may place multiple test orders.

DROP INDEX IF EXISTS idx_syk_ec_gifts_orders_one_per_email;

CREATE UNIQUE INDEX idx_syk_ec_gifts_orders_one_per_email
  ON syk_ec_gifts_orders (email)
  WHERE email <> 'josh.rakosky@proforma.com';
