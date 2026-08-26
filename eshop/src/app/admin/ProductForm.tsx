'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Category = { id: string; name: string }

type ProductFormValues = {
  name: string
  slug: string
  description: string
  price: string
  imageUrl: string
  stock: string
  categoryId: string
}

export function ProductForm({
  categories,
  productId,
  initialValues,
}: {
  categories: Category[]
  productId?: string
  initialValues?: ProductFormValues
}) {
  const router = useRouter()
  const [values, setValues] = useState<ProductFormValues>(
    initialValues ?? {
      name: '',
      slug: '',
      description: '',
      price: '',
      imageUrl: '',
      stock: '100',
      categoryId: categories[0]?.id ?? '',
    }
  )
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function update<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const priceCents = Math.round(parseFloat(values.price.replace(',', '.')) * 100)
    const payload = {
      name: values.name,
      slug: values.slug,
      description: values.description,
      priceCents,
      imageUrl: values.imageUrl,
      stock: parseInt(values.stock, 10),
      categoryId: values.categoryId,
    }

    const url = productId ? `/api/admin/products/${productId}` : '/api/admin/products'
    const method = productId ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    setLoading(false)

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Uložení se nezdařilo.')
      return
    }

    router.push('/admin')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-lg flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Název
        <input
          required
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          className="rounded border border-black/20 px-3 py-2 dark:border-white/20"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Slug (URL identifikátor)
        <input
          required
          pattern="[a-z0-9\-]+"
          value={values.slug}
          onChange={(e) => update('slug', e.target.value)}
          className="rounded border border-black/20 px-3 py-2 dark:border-white/20"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Popis
        <textarea
          required
          rows={4}
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
          className="rounded border border-black/20 px-3 py-2 dark:border-white/20"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Cena (Kč)
        <input
          required
          type="text"
          inputMode="decimal"
          value={values.price}
          onChange={(e) => update('price', e.target.value)}
          className="rounded border border-black/20 px-3 py-2 dark:border-white/20"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        URL obrázku (nebo cesta začínající &quot;/&quot;, např. /images/produkt.svg)
        <input
          required
          type="text"
          value={values.imageUrl}
          onChange={(e) => update('imageUrl', e.target.value)}
          className="rounded border border-black/20 px-3 py-2 dark:border-white/20"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Skladem (ks)
        <input
          required
          type="number"
          min={0}
          value={values.stock}
          onChange={(e) => update('stock', e.target.value)}
          className="rounded border border-black/20 px-3 py-2 dark:border-white/20"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Kategorie
        <select
          required
          value={values.categoryId}
          onChange={(e) => update('categoryId', e.target.value)}
          className="rounded border border-black/20 px-3 py-2 dark:border-white/20"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {loading ? 'Ukládám…' : 'Uložit'}
      </button>
    </form>
  )
}
