import { prisma } from '@/lib/prisma'
import { ProductForm } from '../../ProductForm'

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Nový produkt</h1>
      <ProductForm categories={categories} />
    </div>
  )
}
