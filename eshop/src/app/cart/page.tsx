'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useCartStore, cartTotalCents } from '@/lib/cart-store'
import { useHasMounted } from '@/lib/use-has-mounted'
import { formatPrice } from '@/lib/money'

export default function CartPage() {
  const { items, setQuantity, removeItem } = useCartStore()
  const { data: session } = useSession()
  const router = useRouter()
  const mounted = useHasMounted()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!mounted) return null

  const total = cartTotalCents(items)

  async function handleCheckout() {
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          email: session?.user?.email,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Platbu se nepodařilo spustit.')
        setLoading(false)
        return
      }
      window.location.href = data.url
    } catch {
      setError('Něco se pokazilo, zkuste to prosím znovu.')
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div>
        <h1 className="mb-4 text-2xl font-semibold">Košík</h1>
        <p className="text-black/60 dark:text-white/60">Košík je prázdný.</p>
        <Link href="/" className="mt-4 inline-block underline">
          Zpět do katalogu
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Košík</h1>
      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 border-b border-black/10 pb-4 dark:border-white/15">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-black/5 dark:bg-white/5">
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-black/60 dark:text-white/60">{formatPrice(item.priceCents)}</p>
            </div>
            <input
              type="number"
              min={1}
              value={item.quantity}
              onChange={(e) => setQuantity(item.productId, parseInt(e.target.value) || 1)}
              className="w-16 rounded border border-black/20 px-2 py-1 text-center dark:border-white/20"
            />
            <p className="w-24 text-right">{formatPrice(item.priceCents * item.quantity)}</p>
            <button
              onClick={() => removeItem(item.productId)}
              className="text-sm text-red-600 underline"
            >
              Odebrat
            </button>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-center justify-between">
        <span className="text-lg font-semibold">Celkem: {formatPrice(total)}</span>
        <button
          onClick={handleCheckout}
          disabled={loading}
          className="rounded bg-black px-6 py-3 text-white disabled:opacity-50 dark:bg-white dark:text-black"
        >
          {loading ? 'Přesměrovávám na platbu…' : 'Přejít k platbě'}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {!session && (
        <p className="mt-3 text-sm text-black/60 dark:text-white/60">
          Nejste přihlášeni — objednávku můžete dokončit i jako host, zadáte email při platbě.
        </p>
      )}
      <button
        onClick={() => router.push('/')}
        className="mt-4 text-sm underline"
      >
        Pokračovat v nákupu
      </button>
    </div>
  )
}
