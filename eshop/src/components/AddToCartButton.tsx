'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/cart-store'

export function AddToCartButton({
  product,
}: {
  product: { id: string; name: string; priceCents: number; imageUrl: string }
}) {
  const addItem = useCartStore((s) => s.addItem)
  const router = useRouter()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem({
      productId: product.id,
      name: product.name,
      priceCents: product.priceCents,
      imageUrl: product.imageUrl,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className="flex gap-3">
      <button
        onClick={handleAdd}
        className="rounded bg-black px-5 py-2 text-white dark:bg-white dark:text-black"
      >
        {added ? 'Přidáno ✓' : 'Přidat do košíku'}
      </button>
      <button
        onClick={() => {
          handleAdd()
          router.push('/cart')
        }}
        className="rounded border border-black/20 px-5 py-2 dark:border-white/20"
      >
        Koupit hned
      </button>
    </div>
  )
}
