-- EC budget is $100 — hide any catalog row whose base price exceeds the budget.
-- Size upcharges on remaining items can still push a line slightly over; cart/API enforce BUDGET.
UPDATE syk_ec_gifts_products
SET active = false
WHERE price > 100;
