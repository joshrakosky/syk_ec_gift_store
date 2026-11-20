'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import CatalogImage from '@/components/CatalogImage'
import ExportOrdersButton from '@/components/ExportOrdersButton'
import HelpIcon from '@/components/HelpIcon'
import { BUDGET, canAfford, remainingBudget } from '@/lib/budget'
import {
  fetchActiveProducts,
  formatCatalogPrice,
  formatPrice,
  getPriceForSize,
  getProductColor,
  getProductStyle,
  previewImage,
  PRODUCT_STYLES,
  productRequiresColor,
  productRequiresSize,
  type GiftProduct,
  type ProductStyle,
} from '@/lib/products'
import {
  cartItemCount,
  cartLineKey,
  cartTotal,
  getCart,
  setCart,
} from '@/lib/session'
import { useRequireEmail } from '@/lib/use-require-email'
import type { CartLine } from '@/types'

const ACCENT = '#ffb81c'
const BG = '#0b1220'

type CardSelection = { color: string; size: string }

export default function ProductsPage() {
  const router = useRouter()
  const { email, ready: authReady } = useRequireEmail()
  const [products, setProducts] = useState<GiftProduct[]>([])
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selections, setSelections] = useState<Record<string, CardSelection>>({})
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [styleFilter, setStyleFilter] = useState<ProductStyle | ''>('')
  const [cart, setCartState] = useState<CartLine[]>([])
  const [showCart, setShowCart] = useState(false)

  useEffect(() => {
    if (!authReady) return
    setCartState(getCart())
  }, [authReady])

  useEffect(() => {
    if (!authReady) return
    let cancelled = false
    fetchActiveProducts()
      .then((rows) => {
        if (!cancelled) setProducts(rows)
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Failed to load products'
        if (!cancelled) setLoadError(message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [authReady])

  const spent = cartTotal(cart)
  const remaining = remainingBudget(spent)
  const activeProduct = products.find((product) => product.id === activeId) ?? null
  const pick = activeId ? selections[activeId] : undefined
  const activeColorName = activeProduct
    ? pick?.color || activeProduct.available_colors?.[0]?.name
    : undefined

  const updateSelection = (productId: string, patch: Partial<CardSelection>) => {
    setSelections((prev) => {
      const current = prev[productId] ?? { color: '', size: '' }
      return { ...prev, [productId]: { ...current, ...patch } }
    })
    setError('')
  }

  const openProduct = (product: GiftProduct) => {
    setError('')
    if (productRequiresColor(product) && !selections[product.id]?.color) {
      updateSelection(product.id, { color: product.available_colors![0].name })
    }
    setActiveId(product.id)
  }

  const closeProduct = () => {
    setActiveId(null)
    setError('')
  }

  const persistCart = (next: CartLine[]) => {
    setCart(next)
    setCartState(next)
  }

  const handleAddToCart = () => {
    if (!activeProduct) return
    const current = selections[activeProduct.id] ?? { color: '', size: '' }
    const needsColor = productRequiresColor(activeProduct)
    const needsSize = productRequiresSize(activeProduct)
    const colorMatch = needsColor ? getProductColor(activeProduct, current.color) : undefined

    if (needsColor && !colorMatch) {
      setError('Please choose a color')
      return
    }
    if (needsSize && !current.size) {
      setError('Please choose a size')
      return
    }

    const unitPrice = getPriceForSize(activeProduct, needsSize ? current.size : undefined)
    if (!canAfford(spent, unitPrice)) {
      setError(`Adding this item would exceed your ${formatPrice(BUDGET)} budget.`)
      return
    }

    const line: CartLine = {
      productId: activeProduct.id,
      name: activeProduct.name,
      sku: activeProduct.sku,
      imageUrl: previewImage(activeProduct, current.color),
      size: needsSize ? current.size : undefined,
      color: needsColor ? current.color : undefined,
      unitPrice,
      qty: 1,
    }

    const key = cartLineKey(line)
    const existing = cart.find((row) => cartLineKey(row) === key)
    let next: CartLine[]
    if (existing) {
      if (!canAfford(spent, unitPrice)) {
        setError(`Adding another would exceed your ${formatPrice(BUDGET)} budget.`)
        return
      }
      next = cart.map((row) =>
        cartLineKey(row) === key ? { ...row, qty: row.qty + 1 } : row
      )
    } else {
      next = [...cart, line]
    }

    persistCart(next)
    setError('')
    closeProduct()
  }

  const updateQty = (key: string, qty: number) => {
    if (qty <= 0) {
      persistCart(cart.filter((row) => cartLineKey(row) !== key))
      return
    }
    const target = cart.find((row) => cartLineKey(row) === key)
    if (!target) return
    const delta = (qty - target.qty) * target.unitPrice
    if (delta > 0 && !canAfford(spent, delta)) {
      setError(`That quantity would exceed your ${formatPrice(BUDGET)} budget.`)
      return
    }
    persistCart(cart.map((row) => (cartLineKey(row) === key ? { ...row, qty } : row)))
    setError('')
  }

  const handleContinue = () => {
    if (cart.length === 0) {
      setError('Add at least one product to continue')
      return
    }
    if (spent > BUDGET) {
      setError(`Cart total exceeds the ${formatPrice(BUDGET)} budget`)
      return
    }
    router.push('/shipping')
  }

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      if (styleFilter && getProductStyle(product) !== styleFilter) return false
      if (!query) return true
      const colorNames = (product.available_colors ?? []).map((color) => color.name).join(' ')
      const haystack = `${product.name} ${product.sku} ${colorNames}`.toLowerCase()
      return haystack.includes(query)
    })
  }, [products, search, styleFilter])

  if (!authReady || !email) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: BG }}>
        <p className="text-xl text-white">Loading...</p>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen px-4 py-10" style={{ backgroundColor: BG }}>
      <ExportOrdersButton />
      <HelpIcon />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <h1 className="font-display mb-2 text-3xl font-bold text-white md:text-4xl">Choose Your Gifts</h1>
          <p className="text-white/80">
            Select products within your {formatPrice(BUDGET)} budget
          </p>
        </div>

        {/* Top nav — Back left / Continue right so shoppers always see them (mockup). */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push('/instructions')}
            className="rounded-md border border-white/40 px-5 py-2.5 font-medium !text-white hover:bg-white/10"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={handleContinue}
            disabled={cart.length === 0}
            className="rounded-md px-5 py-2.5 font-medium !text-gray-900 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ backgroundColor: ACCENT }}
          >
            Continue to shipping →
          </button>
        </div>

        {/* Budget bar sits under the top nav actions */}
        <div className="mb-6 rounded-lg bg-white/10 p-4 text-white backdrop-blur-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              Spent: <strong>{formatPrice(spent)}</strong>
            </span>
            <span>
              Remaining: <strong>{formatPrice(remaining)}</strong>
            </span>
            <button
              type="button"
              onClick={() => setShowCart(true)}
              className="rounded-md px-3 py-1.5 font-medium !text-gray-900"
              style={{ backgroundColor: ACCENT }}
            >
              Cart ({cartItemCount(cart)})
            </button>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, (spent / BUDGET) * 100)}%`,
                backgroundColor: ACCENT,
              }}
            />
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            id="product-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-md border border-gray-300 px-4 py-2 sm:max-w-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStyleFilter('')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                !styleFilter ? 'bg-[#ffb81c] !text-gray-900' : 'bg-white/10 !text-white'
              }`}
            >
              All
            </button>
            {PRODUCT_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setStyleFilter(style)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  styleFilter === style ? 'bg-[#ffb81c] !text-gray-900' : 'bg-white/10 !text-white'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="text-center text-white">Loading products...</p>}
        {loadError && <p className="text-center text-red-300">{loadError}</p>}

        {!loading && !loadError && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => openProduct(product)}
                className="group rounded-lg bg-white p-3 text-left shadow-lg transition-shadow duration-200 hover:shadow-[0_0_22px_rgba(255,184,28,0.55)] focus:outline-none focus:ring-4 focus:ring-[#ffb81c]"
              >
                <h2 className="font-display mb-2 min-h-[2.5rem] text-sm font-bold leading-snug text-gray-900">
                  {product.name}
                </h2>
                {/* Square frame + contain so wide bags/duffels are not cropped off-card. */}
                <div className="aspect-square w-full overflow-hidden rounded-md bg-gray-100">
                  <CatalogImage
                    src={previewImage(product)}
                    fallbacks={(product.available_colors ?? []).map((color) => color.image_url)}
                    alt={product.name}
                    className="block h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 text-sm font-medium text-gray-700">{formatCatalogPrice(product)}</p>
              </button>
            ))}
          </div>
        )}

        {error && !activeProduct && (
          <p className="mt-4 text-center text-sm text-red-300">{error}</p>
        )}
      </div>

      {/* Product detail modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={closeProduct}
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">{activeProduct.name}</h2>
              <button type="button" onClick={closeProduct} className="text-2xl text-gray-500" aria-label="Close">
                ×
              </button>
            </div>
            <div className="mb-4 aspect-square overflow-hidden rounded-md bg-gray-100">
              <CatalogImage
                src={previewImage(activeProduct, activeColorName)}
                alt={activeProduct.name}
                className="h-full w-full object-contain"
              />
            </div>
            {activeProduct.description && (
              <p className="mb-4 text-sm text-gray-600">{activeProduct.description}</p>
            )}
            <p className="mb-4 font-semibold text-gray-900">
              {formatPrice(
                getPriceForSize(
                  activeProduct,
                  productRequiresSize(activeProduct) ? pick?.size : undefined
                )
              )}
            </p>

            {productRequiresColor(activeProduct) && (
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-gray-700">Color</p>
                <div className="flex flex-wrap gap-2">
                  {activeProduct.available_colors!.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => updateSelection(activeProduct.id, { color: color.name })}
                      className={`rounded-md border px-3 py-1.5 text-sm font-medium text-gray-900 ${
                        pick?.color === color.name
                          ? 'border-[#ffb81c] bg-[#ffb81c]/25'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {color.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {productRequiresSize(activeProduct) && (
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-gray-700">Size</p>
                <div className="flex flex-wrap gap-2">
                  {activeProduct.available_sizes!.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => updateSelection(activeProduct.id, { size })}
                      className={`rounded-md border px-3 py-1.5 text-sm font-medium text-gray-900 ${
                        pick?.size === size
                          ? 'border-[#ffb81c] bg-[#ffb81c]/25'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full rounded-md py-3 font-medium text-gray-900 hover:opacity-90"
              style={{ backgroundColor: ACCENT }}
            >
              Add to cart
            </button>
          </div>
        </div>
      )}

      {/* Cart drawer */}
      {showCart && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          onClick={() => setShowCart(false)}
          style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-bold text-gray-900">Your cart</h2>
              <button type="button" onClick={() => setShowCart(false)} className="text-2xl text-gray-500">
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 && <p className="text-gray-600">Cart is empty.</p>}
              {cart.map((line) => {
                const key = cartLineKey(line)
                return (
                  <div key={key} className="mb-4 flex gap-3 border-b border-gray-100 pb-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
                      <CatalogImage src={line.imageUrl} alt={line.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{line.name}</p>
                      <p className="text-xs text-gray-500">
                        {[line.color, line.size].filter(Boolean).join(' · ')}
                      </p>
                      <p className="text-sm text-gray-700">{formatPrice(line.unitPrice)}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="h-7 w-7 rounded border border-gray-300 text-gray-800"
                          onClick={() => updateQty(key, line.qty - 1)}
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm text-gray-900">{line.qty}</span>
                        <button
                          type="button"
                          className="h-7 w-7 rounded border border-gray-300 text-gray-800"
                          onClick={() => updateQty(key, line.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="border-t p-4">
              <p className="mb-3 text-sm text-gray-700">
                Total: <strong>{formatPrice(spent)}</strong> · Remaining:{' '}
                <strong>{formatPrice(remaining)}</strong>
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowCart(false)
                  handleContinue()
                }}
                disabled={cart.length === 0}
                className="w-full rounded-md py-3 font-medium text-gray-900 disabled:opacity-50"
                style={{ backgroundColor: ACCENT }}
              >
                Continue to shipping →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
