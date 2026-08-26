import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore, cartTotalCents, cartItemCount } from './cart-store'

const product = {
  productId: 'p1',
  name: 'Test produkt',
  priceCents: 10000,
  imageUrl: 'https://example.com/img.jpg',
}

describe('cart store', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('adds a new item', () => {
    useCartStore.getState().addItem(product)
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(1)
  })

  it('increments quantity when adding the same product twice', () => {
    useCartStore.getState().addItem(product)
    useCartStore.getState().addItem(product, 2)
    expect(useCartStore.getState().items[0].quantity).toBe(3)
  })

  it('removes an item when quantity is set to 0', () => {
    useCartStore.getState().addItem(product)
    useCartStore.getState().setQuantity(product.productId, 0)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('computes total price and item count', () => {
    useCartStore.getState().addItem(product, 2)
    const items = useCartStore.getState().items
    expect(cartTotalCents(items)).toBe(20000)
    expect(cartItemCount(items)).toBe(2)
  })
})
