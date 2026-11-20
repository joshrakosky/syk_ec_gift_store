# Stryker Gift Store

Invite-only gift selection for Stryker employees. Built from the RA Leadership store pattern with a multi-item `$200` budget cart and international shipping fields.

## Flow

Login (email allowlist) → Instructions → Products → Shipping → Review → Confirmation

## Setup

1. `npm install`
2. Copy `.env.local` from a sibling store on the shared Supabase project (`mmyntylranudwezcnios` / `syk_ivs`), or set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Apply migrations in order (SQL editor or MCP):
   - `migrations/01-syk-gifts-schema.sql`
   - `migrations/02-syk-gifts-seed-products.sql`
4. `npm run dev` → http://localhost:3000
5. Test with `josh.rakosky@proforma.com`

## Tables

- `syk_gifts_products`
- `syk_gifts_orders`
- `syk_gifts_order_items`

## Export

Password-gated Excel button (password `ADMIN`): **Order Details** + **Product Counts**.

Hide with `NEXT_PUBLIC_SHOW_EXPORT=false`.

## Catalog swap

Placeholder products are seeded for UX testing. Replace via a spreadsheet seed (same columns as `syk_gifts_products`, upsert on `sku`) and drop final images under `public/images/`.
