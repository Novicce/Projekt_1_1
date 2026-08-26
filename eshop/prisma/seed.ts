import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const CATEGORIES = [
  { name: 'Elektronika', slug: 'elektronika' },
  { name: 'Domácnost', slug: 'domacnost' },
  { name: 'Sport', slug: 'sport' },
]

const PRODUCTS = [
  {
    name: 'Bezdrátová sluchátka',
    slug: 'bezdratova-sluchatka',
    description: 'Bluetooth sluchátka s aktivním potlačením hluku a výdrží 30 hodin.',
    priceCents: 249900,
    imageUrl: '/images/headphones.svg',
    category: 'elektronika',
  },
  {
    name: 'Chytré hodinky',
    slug: 'chytre-hodinky',
    description: 'Sledování tepové frekvence, spánku a notifikace z telefonu na zápěstí.',
    priceCents: 399900,
    imageUrl: '/images/smartwatch.svg',
    category: 'elektronika',
  },
  {
    name: 'Mechanická klávesnice',
    slug: 'mechanicka-klavesnice',
    description: 'Podsvícená klávesnice s hnědými spínači pro příjemné psaní.',
    priceCents: 189900,
    imageUrl: '/images/keyboard.svg',
    category: 'elektronika',
  },
  {
    name: 'Tlakový hrnec',
    slug: 'tlakovy-hrnec',
    description: 'Nerezový tlakový hrnec o objemu 6 litrů, vhodný na indukci.',
    priceCents: 159900,
    imageUrl: '/images/cooker.svg',
    category: 'domacnost',
  },
  {
    name: 'Sada nožů',
    slug: 'sada-nozu',
    description: 'Sada 5 kuchyňských nožů z nerezové oceli s dřevěným stojanem.',
    priceCents: 129900,
    imageUrl: '/images/knives.svg',
    category: 'domacnost',
  },
  {
    name: 'Jogamatka',
    slug: 'jogamatka',
    description: 'Protiskluzová podložka na jógu, tloušťka 6 mm, s popruhem na nošení.',
    priceCents: 49900,
    imageUrl: '/images/yoga.svg',
    category: 'sport',
  },
  {
    name: 'Činky sada 20 kg',
    slug: 'cinky-sada-20kg',
    description: 'Nastavitelné jednoruční činky, celková zátěž 20 kg.',
    priceCents: 219900,
    imageUrl: '/images/dumbbells.svg',
    category: 'sport',
  },
  {
    name: 'Sportovní láhev',
    slug: 'sportovni-lahev',
    description: 'Nerezová termoláhev udrží nápoj studený 24 hodin, objem 750 ml.',
    priceCents: 39900,
    imageUrl: '/images/bottle.svg',
    category: 'sport',
  },
]

async function main() {
  const categoryIdBySlug = new Map<string, string>()

  for (const category of CATEGORIES) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    })
    categoryIdBySlug.set(category.slug, created.id)
  }

  for (const product of PRODUCTS) {
    const { category, ...rest } = product
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: { ...rest, categoryId: categoryIdBySlug.get(category)! },
      create: { ...rest, categoryId: categoryIdBySlug.get(category)! },
    })
  }

  const adminPasswordHash = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@eshop.cz' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@eshop.cz',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  })

  console.log('Seed dokončen. Admin účet: admin@eshop.cz / admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
