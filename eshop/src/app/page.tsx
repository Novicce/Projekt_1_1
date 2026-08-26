import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { ProductCard } from '@/components/ProductCard'

export default async function HomePage({ searchParams }: PageProps<'/'>) {
  const { category } = await searchParams
  const categorySlug = typeof category === 'string' ? category : undefined

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.findMany({
      where: categorySlug ? { category: { slug: categorySlug } } : undefined,
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Katalog produktů</h1>
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        <Link
          href="/"
          className={`rounded-full border px-3 py-1 ${!categorySlug ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-black/20 dark:border-white/20'}`}
        >
          Vše
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/?category=${c.slug}`}
            className={`rounded-full border px-3 py-1 ${categorySlug === c.slug ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-black/20 dark:border-white/20'}`}
          >
            {c.name}
          </Link>
        ))}
      </div>
      {products.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">V této kategorii zatím nejsou žádné produkty.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
