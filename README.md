# Stryker Emergency Care Gift Store

Invite-only gift selection for Stryker Emergency Care. Cloned from the base SYK gift store with a multi-item `$100` budget cart, `syk_ec_gifts_*` tables, and `SYKEC-###` order numbers on the shared Supabase project.

## Flow

Login (email allowlist) → Instructions → Products → Shipping → Review → Confirmation

## Setup

1. `npm install`
2. Copy `.env.local` from a sibling store on the shared Supabase project (`mmyntylranudwezcnios` / `syk_ivs`), or set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Apply migrations in order (SQL editor or MCP):
   - `migrations/01-syk-ec-gifts-schema.sql`
   - `migrations/02-syk-ec-gifts-seed-products.sql` (optional placeholder)
   - `migrations/03a-add-item-number.sql` (safe if columns already exist)
   - `migrations/03-syk-ec-gifts-catalog-from-sheet.sql`
   - `migrations/04-allow-multi-order-test-email.sql`
   - `migrations/05-deactivate-syk-pr-805308.sql`
   - `migrations/06-deactivate-over-100.sql`
4. `npm run dev` → http://localhost:3000
5. Test with `josh.rakosky@proforma.com` (only allowlisted user until the EC roster is added)

## Tables

- `syk_ec_gifts_products`
- `syk_ec_gifts_orders`
- `syk_ec_gifts_order_items`

Product SKUs stay `SYK-*` (shared image assets). Order numbers use `SYKEC-###`.

## Export

Password-gated Excel button (password `ADMIN`): **Order Details** + **Product Counts**.

Order Details includes a constant **Shipper #** (`664481316`) for the team — not shown on the shopper UI.

Hide with `NEXT_PUBLIC_SHOW_EXPORT=false`.

## Catalog

Production catalog comes from `03-syk-ec-gifts-catalog-from-sheet.sql`. Migration `06` deactivates any product with base `price > 100` so the storefront matches the `$100` budget.
