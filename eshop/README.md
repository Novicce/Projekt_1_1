# MůjEshop

Ukázkový produkční e-shop postavený na Next.js 16 (App Router, TypeScript), Prisma
(SQLite), NextAuth (Auth.js v5) a Stripe Checkout v testovacím režimu.

## Funkce

- Katalog produktů s filtrováním podle kategorií
- Detail produktu a košík (perzistentní v `localStorage` přes Zustand)
- Registrace a přihlášení uživatelů (email + heslo, hesla hashovaná přes bcrypt)
- Checkout přes Stripe Checkout Session (testovací režim) + webhook, který po
  úspěšné platbě označí objednávku jako zaplacenou
- Historie objednávek přihlášeného uživatele
- Administrace (chráněná rolí `ADMIN`) pro vytváření, úpravu a mazání produktů

## Požadavky

- Node.js 20.9+
- Účet na [Stripe](https://dashboard.stripe.com/register) (pro checkout — stačí testovací režim, platbu není potřeba nijak ověřovat)

## Instalace

```bash
cd eshop
npm install
cp .env.example .env
```

Vyplňte v `.env`:

| Proměnná | Popis |
| --- | --- |
| `DATABASE_URL` | Cesta k SQLite databázi, výchozí `file:./dev.db` funguje bez úprav |
| `NEXTAUTH_SECRET` | Náhodný řetězec pro podepisování session (vygenerujte např. `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | URL běžící aplikace, lokálně `http://localhost:3000` |
| `STRIPE_SECRET_KEY` | Tajný testovací klíč ze Stripe Dashboardu (`sk_test_...`) |
| `STRIPE_PUBLISHABLE_KEY` | Veřejný testovací klíč (`pk_test_...`), zatím se v kódu nepoužívá, ale je připraven pro budoucí rozšíření o Stripe Elements |
| `STRIPE_WEBHOOK_SECRET` | Podpisový klíč webhooku (`whsec_...`), viz níže |
| `NEXT_PUBLIC_BASE_URL` | Veřejná URL aplikace použitá pro Stripe redirecty |

## Databáze

```bash
npx prisma migrate dev   # vytvoří SQLite databázi a spustí migrace
npx prisma db seed       # naplní ukázkovými produkty a kategoriemi
```

Seed vytvoří i administrátorský účet:

- email: `admin@eshop.cz`
- heslo: `admin123`

**Před nasazením do produkce toto heslo změňte** (nebo účet smažte a vytvořte
nový přes registraci, kterému pak ručně v databázi nastavíte roli `ADMIN`).

## Spuštění

```bash
npm run dev
```

Aplikace poběží na `http://localhost:3000`.

## Stripe webhook (lokální vývoj)

Pro doručování webhooků lokálně použijte [Stripe CLI](https://stripe.com/docs/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Příkaz vypíše `whsec_...` klíč — vložte ho do `STRIPE_WEBHOOK_SECRET` v `.env`.
Bez webhooku se objednávka po zaplacení neoznačí jako `PAID` (zůstane `PENDING`).

## Testy a kontrola kvality

```bash
npm run lint        # ESLint
npx tsc --noEmit    # typová kontrola
npm test            # Vitest (unit testy pro košík a formátování cen)
npm run build       # produkční build
```

## Struktura projektu

```
prisma/schema.prisma   databázové schéma (User, Product, Category, Order, OrderItem)
prisma/seed.ts          ukázková data + admin účet
src/app/                stránky a API route handlery (App Router)
src/components/         sdílené UI komponenty
src/lib/                Prisma klient, NextAuth konfigurace, Stripe klient, cart store
src/proxy.ts             ochrana /admin a /account (Next.js 16 nahrazuje middleware.ts proxy.ts)
```

## Nasazení do produkce

- Nahraďte SQLite databázi produkčním řešením (např. PostgreSQL) — stačí
  změnit `provider` v `prisma/schema.prisma` a `DATABASE_URL`.
- Nastavte ostrá Stripe API klíčová (bez `_test`) a odpovídající webhook v
  Stripe Dashboardu.
- Vygenerujte silný `NEXTAUTH_SECRET` a nastavte `NEXTAUTH_URL`/`NEXT_PUBLIC_BASE_URL`
  na skutečnou doménu.
