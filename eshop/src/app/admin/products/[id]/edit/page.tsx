import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ProductForm } from '../../../ProductForm'

export default async function EditProductPage({ params }: PageProps<'/admin/products/[id]/edit'>) {
  const { id } = await params
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ])

  if (!product) notFound()

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Upravit produkt</h1>
      <ProductForm
        categories={categories}
        productId={product.id}
        initialValues={{
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: (product.priceCents / 100).toString(),
          imageUrl: product.imageUrl,
          stock: product.stock.toString(),
          categoryId: product.categoryId,
        }}
      />
    </div>
  )
}
