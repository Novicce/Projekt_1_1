import Image from 'next/image'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/money'
import { AddToCartButton } from '@/components/AddToCartButton'

export default async function ProductPage({ params }: PageProps<'/product/[slug]'>) {
  const { slug } = await params
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  })

  if (!product) notFound()

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-black/5 dark:bg-white/5">
        <Image src={product.imageUrl} alt={product.name} fill className="object-cover" priority />
      </div>
      <div>
        <p className="text-sm text-black/60 dark:text-white/60">{product.category.name}</p>
        <h1 className="mt-1 text-2xl font-semibold">{product.name}</h1>
        <p className="mt-3 text-xl">{formatPrice(product.priceCents, product.currency)}</p>
        <p className="mt-4 text-black/80 dark:text-white/80">{product.description}</p>
        <p className="mt-2 text-sm text-black/60 dark:text-white/60">
          Skladem: {product.stock} ks
        </p>
        <div className="mt-6">
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  )
}
