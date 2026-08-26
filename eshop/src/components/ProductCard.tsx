import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/money'

export function ProductCard({
  product,
}: {
  product: { slug: string; name: string; priceCents: number; currency: string; imageUrl: string }
}) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-black/10 transition hover:shadow-md dark:border-white/15"
    >
      <div className="relative aspect-square bg-black/5 dark:bg-white/5">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="text-sm font-medium">{product.name}</span>
        <span className="text-sm text-black/70 dark:text-white/70">
          {formatPrice(product.priceCents, product.currency)}
        </span>
      </div>
    </Link>
  )
}
