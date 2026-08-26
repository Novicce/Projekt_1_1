'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useCartStore, cartItemCount } from '@/lib/cart-store'
import { useHasMounted } from '@/lib/use-has-mounted'

export function Header() {
  const { data: session } = useSession()
  const items = useCartStore((s) => s.items)
  const mounted = useHasMounted()

  const count = mounted ? cartItemCount(items) : 0

  return (
    <header className="border-b border-black/10 dark:border-white/15">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold">
          MůjEshop
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/">Katalog</Link>
          {session?.user.role === 'ADMIN' && <Link href="/admin">Administrace</Link>}
          {session ? (
            <>
              <Link href="/account/orders">Moje objednávky</Link>
              <button onClick={() => signOut({ callbackUrl: '/' })} className="cursor-pointer">
                Odhlásit ({session.user.name ?? session.user.email})
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Přihlásit</Link>
              <Link href="/register">Registrace</Link>
            </>
          )}
          <Link href="/cart" className="font-medium">
            Košík{count > 0 ? ` (${count})` : ''}
          </Link>
        </nav>
      </div>
    </header>
  )
}
