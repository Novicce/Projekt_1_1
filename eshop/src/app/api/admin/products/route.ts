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

export async function GET() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json({ products })
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Neplatná data.' }, { status: 400 })
  }

  const existing = await prisma.product.findUnique({ where: { slug: parsed.data.slug } })
  if (existing) {
    return NextResponse.json({ error: 'Produkt s tímto slugem už existuje.' }, { status: 409 })
  }

  const product = await prisma.product.create({ data: parsed.data })
  return NextResponse.json({ product })
}
