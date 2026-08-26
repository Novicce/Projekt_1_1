import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/money'
import { DeleteProductButton } from './DeleteProductButton'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Administrace produktů</h1>
        <Link
          href="/admin/products/new"
          className="rounded bg-black px-4 py-2 text-sm text-white dark:bg-white dark:text-black"
        >
          + Nový produkt
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-black/10 dark:border-white/15">
            <tr>
              <th className="py-2">Název</th>
              <th className="py-2">Kategorie</th>
              <th className="py-2">Cena</th>
              <th className="py-2">Sklad</th>
              <th className="py-2 text-right">Akce</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-black/5 dark:border-white/10">
                <td className="py-2">{p.name}</td>
                <td className="py-2">{p.category.name}</td>
                <td className="py-2">{formatPrice(p.priceCents, p.currency)}</td>
                <td className="py-2">{p.stock}</td>
                <td className="py-2 text-right">
                  <Link href={`/admin/products/${p.id}/edit`} className="underline">
                    Upravit
                  </Link>
                  <span className="mx-2">·</span>
                  <DeleteProductButton productId={p.id} productName={p.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
