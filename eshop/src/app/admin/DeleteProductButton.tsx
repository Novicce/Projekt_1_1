'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string
  productName: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm(`Opravdu smazat produkt "${productName}"?`)) return
    setLoading(true)
    const res = await fetch(`/api/admin/products/${productId}`, { method: 'DELETE' })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert(data.error ?? 'Smazání se nezdařilo.')
      return
    }
    router.refresh()
  }

  return (
    <button onClick={handleDelete} disabled={loading} className="text-red-600 underline disabled:opacity-50">
      Smazat
    </button>
  )
}
