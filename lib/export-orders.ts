// Excel builders: Order Details (one row per line item) + Product Counts.

import { formatPrice } from '@/lib/products'
import type { OrderItem, OrderWithItems } from '@/types'

export function buildOrderDetailRows(orders: OrderWithItems[]) {
  const rows: Record<string, string | number>[] = []

  for (const order of orders) {
    const items = order.items?.length ? order.items : [null]
    for (const item of items) {
      rows.push({
        'Order Number': order.order_number,
        'Order Date': new Date(order.created_at).toLocaleDateString(),
        'First Name': order.first_name,
        'Last Name': order.last_name,
        Email: order.email,
        Phone: order.shipping_phone,
        'Shipping Name': order.shipping_name,
        'Shipping Address': order.shipping_address,
        'Address 2': order.shipping_address2 || '',
        City: order.shipping_city,
        State: order.shipping_state || '',
        'Postal / ZIP': order.shipping_zip,
        Country: order.shipping_country,
        'Address Type': order.address_type,
        'VAT / EORI': order.vat_eori || '',
        'Product Name': item?.product_name || '',
        Color: item?.color || '',
        Size: item?.size || '',
        SKU: item?.sku || '',
        'Item #': item?.item_number || '',
        'Unit Price': item ? formatPrice(Number(item.unit_price)) : '',
        Quantity: item?.quantity ?? '',
        'Line Total': item ? formatPrice(Number(item.line_total)) : '',
        'Order Total': formatPrice(Number(order.order_total)),
      })
    }
  }

  return rows
}

export function buildProductCountRows(orders: OrderWithItems[]) {
  const counts = new Map<
    string,
    { name: string; sku: string; itemNumber: string; quantity: number }
  >()

  for (const order of orders) {
    for (const item of order.items ?? []) {
      const variantParts = [item.product_name]
      if (item.color) variantParts.push(String(item.color))
      if (item.size) variantParts.push(String(item.size))
      const name = variantParts.join(' - ')
      const sku = item.sku
      const itemNumber = item.item_number || ''
      const key = `${sku}::${name}`
      const existing = counts.get(key)
      if (existing) {
        existing.quantity += item.quantity
      } else {
        counts.set(key, { name, sku, itemNumber, quantity: item.quantity })
      }
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => a.name.localeCompare(b.name) || a.sku.localeCompare(b.sku))
    .map((row) => ({
      'Product Name': row.name,
      SKU: row.sku,
      'Item #': row.itemNumber,
      Quantity: row.quantity,
    }))
}

export function giftExportFilename(date = new Date()): string {
  return `syk-gifts-orders-${date.toISOString().split('T')[0]}.xlsx`
}

export type { OrderItem }
