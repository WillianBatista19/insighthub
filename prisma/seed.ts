import { PrismaClient, EventType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const URLS = ['/', '/menu', '/contact', '/about', '/reservations']
const REFERRERS: (string | null)[] = ['https://google.com', 'https://instagram.com', null]
const CUSTOM_EVENT_NAMES = [
  'signup_click',
  'newsletter_signup',
  'download_menu',
  'contact_form_submit',
  'reservation_started',
]

function weightedCountry(): string {
  const r = Math.random()
  if (r < 0.6) return 'BR'
  if (r < 0.8) return 'US'
  if (r < 0.9) return 'PT'
  const others = ['ES', 'FR', 'DE', 'GB', 'CA']
  return others[Math.floor(Math.random() * others.length)]
}

function randomPastDate(daysAgo: number): Date {
  const now = new Date()
  const past = new Date(now)
  past.setDate(past.getDate() - daysAgo)
  return new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()))
}

function randomReferrer(): string | null {
  return REFERRERS[Math.floor(Math.random() * REFERRERS.length)]
}

function randomUrl(): string {
  return URLS[Math.floor(Math.random() * URLS.length)]
}

async function seedEventsForSite(siteId: string, count: number) {
  await prisma.event.deleteMany({ where: { siteId } })

  const events: {
    siteId: string
    type: EventType
    name: string
    url: string
    referrer: string | null
    userAgent: string
    country: string
    sessionId: string
    createdAt: Date
  }[] = []

  let remaining = count
  while (remaining > 0) {
    const sessionId = `sess_${Math.random().toString(36).slice(2)}`
    const sessionEventsCount = Math.min(remaining, Math.floor(Math.random() * 4) + 1)
    const sessionDate = randomPastDate(90)
    const referrer = randomReferrer()

    for (let i = 0; i < sessionEventsCount; i++) {
      const isCustom = i > 0 && Math.random() < 0.15
      events.push({
        siteId,
        type: isCustom ? EventType.CUSTOM : EventType.PAGEVIEW,
        name: isCustom
          ? CUSTOM_EVENT_NAMES[Math.floor(Math.random() * CUSTOM_EVENT_NAMES.length)]
          : 'pageview',
        url: randomUrl(),
        referrer: i === 0 ? referrer : null,
        userAgent: 'Mozilla/5.0 (Seed Script)',
        country: weightedCountry(),
        sessionId,
        createdAt: new Date(sessionDate.getTime() + i * 60_000),
      })
    }
    remaining -= sessionEventsCount
  }

  await prisma.event.createMany({ data: events })
}

async function main() {
  const hashedPassword = await bcrypt.hash('demo1234', 10)

  const user = await prisma.user.upsert({
    where: { email: 'demo@insighthub.com' },
    update: {},
    create: {
      email: 'demo@insighthub.com',
      password: hashedPassword,
      name: 'Demo User',
      plan: 'FREE',
    },
  })

  const restaurant = await prisma.site.upsert({
    where: { apiKey: 'seed_restaurant_key' },
    update: {},
    create: {
      name: 'My Restaurant',
      domain: 'myrestaurant.com',
      apiKey: 'seed_restaurant_key',
      userId: user.id,
    },
  })

  const portfolio = await prisma.site.upsert({
    where: { apiKey: 'seed_portfolio_key' },
    update: {},
    create: {
      name: 'My Portfolio',
      domain: 'myportfolio.com',
      apiKey: 'seed_portfolio_key',
      userId: user.id,
    },
  })

  await seedEventsForSite(restaurant.id, 1500)
  await seedEventsForSite(portfolio.id, 1500)

  console.log('Seed complete:', {
    user: user.email,
    sites: [restaurant.domain, portfolio.domain],
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
