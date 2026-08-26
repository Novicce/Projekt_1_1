import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const schema = z.object({
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'Slug smí obsahovat jen malá písmena, čísla a pomlčky.'),
  description: z.string().min(1),
  priceCents: z.number().int().min(1),
  imageUrl: z.string().refine((v) => v.startsWith('/') || z.url().safeParse(v).success, {
    message: 'Zadejte platnou URL adresu nebo cestu začínající "/".',
  }),
  stock: z.number().int().min(0),
  categoryId: z.string().min(1),
})

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Neplatná data.' }, { status: 400 })
  }

  const conflict = await prisma.product.findFirst({
    where: { slug: parsed.data.slug, NOT: { id } },
  })
  if (conflict) {
    return NextResponse.json({ error: 'Produkt s tímto slugem už existuje.' }, { status: 409 })
  }

  const product = await prisma.product.update({ where: { id }, data: parsed.data })
  return NextResponse.json({ product })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    await prisma.product.delete({ where: { id } })
  } catch {
    return NextResponse.json(
      { error: 'Produkt nelze smazat, protože je součástí existujících objednávek.' },
      { status: 409 }
    )
  }
  return NextResponse.json({ ok: true })
}
