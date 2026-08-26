import Link from 'next/link'

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-md text-center">
      <h1 className="mb-4 text-2xl font-semibold">Platba byla zrušena</h1>
      <p className="text-black/70 dark:text-white/70">
        Objednávku jste nedokončili. Položky zůstávají v košíku, můžete to zkusit znovu.
      </p>
      <div className="mt-6">
        <Link href="/cart" className="underline">
          Zpět do košíku
        </Link>
      </div>
    </div>
  )
}
