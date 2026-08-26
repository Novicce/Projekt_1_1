import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/money'

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Čeká na platbu',
  PAID: 'Zaplaceno',
  CANCELED: 'Zrušeno',
}

export default async function OrdersPage() {
  const session = await auth()
  if (!session) return null

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Moje objednávky</h1>
      {orders.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">Zatím nemáte žádné objednávky.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-lg border border-black/10 p-4 dark:border-white/15">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-black/60 dark:text-white/60">
                  #{order.id.slice(-8)}
                </span>
                <span className="text-sm font-medium">
                  {STATUS_LABELS[order.status] ?? order.status}
                </span>
              </div>
              <ul className="mt-2 text-sm text-black/80 dark:text-white/80">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity}× {item.productName}
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span>{order.createdAt.toLocaleDateString('cs-CZ')}</span>
                <span className="font-semibold">{formatPrice(order.totalCents, order.currency)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
