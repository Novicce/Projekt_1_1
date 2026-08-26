'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/lib/cart-store'

export default function CheckoutSuccessPage() {
  const clear = useCartStore((s) => s.clear)

  useEffect(() => {
    clear()
  }, [clear])

  return (
    <div className="mx-auto max-w-md text-center">
      <h1 className="mb-4 text-2xl font-semibold">Děkujeme za objednávku!</h1>
      <p className="text-black/70 dark:text-white/70">
        Platba proběhla úspěšně. Potvrzení objednávky uvidíte v sekci Moje objednávky, jakmile
        Stripe dokončí zpracování platby.
      </p>
      <div className="mt-6 flex justify-center gap-4">
        <Link href="/" className="underline">
          Zpět do katalogu
        </Link>
        <Link href="/account/orders" className="underline">
          Moje objednávky
        </Link>
      </div>
    </div>
  )
}
