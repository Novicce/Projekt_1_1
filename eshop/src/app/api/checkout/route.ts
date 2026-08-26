import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { auth } from '@/lib/auth'

const schema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
})

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Neplatný obsah košíku.' }, { status: 400 })
  }

  const session = await auth()

  const productIds = parsed.data.items.map((i) => i.productId)
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } })

  if (products.length !== productIds.length) {
    return NextResponse.json({ error: 'Některý produkt už není dostupný.' }, { status: 400 })
  }

  const lineItems = parsed.data.items.map((item) => {
    const product = products.find((p) => p.id === item.productId)!
    return { product, quantity: item.quantity }
  })

  const totalCents = lineItems.reduce((sum, li) => sum + li.product.priceCents * li.quantity, 0)

  const order = await prisma.order.create({
    data: {
      userId: session?.user?.id,
      email: session?.user?.email ?? '',
      totalCents,
      currency: 'czk',
      items: {
        create: lineItems.map((li) => ({
          productId: li.product.id,
          quantity: li.quantity,
          priceCents: li.product.priceCents,
          productName: li.product.name,
        })),
      },
    },
  })

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? new URL(request.url).origin

  try {
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems.map((li) => ({
        quantity: li.quantity,
        price_data: {
          currency: li.product.currency,
          unit_amount: li.product.priceCents,
          product_data: { name: li.product.name },
        },
      })),
      customer_email: session?.user?.email ?? undefined,
      success_url: `${baseUrl}/checkout/success?order=${order.id}`,
      cancel_url: `${baseUrl}/checkout/cancel?order=${order.id}`,
      metadata: { orderId: order.id },
    })

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: checkoutSession.id },
    })

    return NextResponse.json({ url: checkoutSession.url })
  } catch (err) {
    await prisma.order.update({ where: { id: order.id }, data: { status: 'CANCELED' } })
    const message = err instanceof Error ? err.message : 'Platbu se nepodařilo spustit.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
