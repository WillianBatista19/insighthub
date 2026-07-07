import { prisma } from '@/lib/db'

export async function getAuthorizedSite(userId: string, siteId: string) {
  return prisma.site.findFirst({ where: { id: siteId, userId } })
}

export function parseDateRange(searchParams: URLSearchParams): { from: Date; to: Date } | null {
  const fromParam = searchParams.get('from')
  const toParam = searchParams.get('to')

  if (!fromParam || !toParam) return null

  const from = new Date(fromParam)
  const to = new Date(toParam)

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null

  return { from, to }
}

const PERIOD_DAYS: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 }

export function getDateRangeForPeriod(period: string): { from: Date; to: Date } {
  const days = PERIOD_DAYS[period] ?? 30
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (days - 1))
  from.setHours(0, 0, 0, 0)
  return { from, to }
}

export interface OverviewStats {
  totalPageviews: number
  uniqueVisitors: number
  totalSessions: number
  bounceRate: number
  topCountry: string | null
}

export async function getOverviewStats(siteId: string, from: Date, to: Date): Promise<OverviewStats> {
  const dateFilter = { gte: from, lte: to }

  const [totalPageviews, sessions, pageviewsBySession, countryGroups] = await Promise.all([
    prisma.event.count({ where: { siteId, type: 'PAGEVIEW', createdAt: dateFilter } }),
    prisma.event.findMany({
      where: { siteId, createdAt: dateFilter },
      distinct: ['sessionId'],
      select: { sessionId: true },
    }),
    prisma.event.groupBy({
      by: ['sessionId'],
      where: { siteId, type: 'PAGEVIEW', createdAt: dateFilter },
      _count: true,
    }),
    prisma.event.groupBy({
      by: ['country'],
      where: { siteId, createdAt: dateFilter },
      _count: true,
    }),
  ])

  const totalSessions = sessions.length
  const bounces = pageviewsBySession.filter((s) => s._count === 1).length
  const bounceRate = totalSessions > 0 ? Math.round((bounces / totalSessions) * 1000) / 10 : 0

  const topCountryGroup = [...countryGroups]
    .filter((g) => g.country)
    .sort((a, b) => b._count - a._count)[0]

  return {
    totalPageviews,
    uniqueVisitors: totalSessions,
    totalSessions,
    bounceRate,
    topCountry: topCountryGroup?.country ?? null,
  }
}

function percentage(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 1000) / 10 : 0
}

export interface TopPage {
  url: string
  count: number
  percentage: number
}

export async function getTopPages(siteId: string, from: Date, to: Date): Promise<TopPage[]> {
  const groups = await prisma.event.groupBy({
    by: ['url'],
    where: { siteId, type: 'PAGEVIEW', createdAt: { gte: from, lte: to } },
    _count: true,
  })

  const total = groups.reduce((sum, g) => sum + g._count, 0)

  return [...groups]
    .sort((a, b) => b._count - a._count)
    .slice(0, 10)
    .map((g) => ({ url: g.url, count: g._count, percentage: percentage(g._count, total) }))
}

export interface TopReferrer {
  referrer: string
  count: number
  percentage: number
}

export async function getTopReferrers(siteId: string, from: Date, to: Date): Promise<TopReferrer[]> {
  const groups = await prisma.event.groupBy({
    by: ['referrer'],
    where: { siteId, type: 'PAGEVIEW', createdAt: { gte: from, lte: to } },
    _count: true,
  })

  const total = groups.reduce((sum, g) => sum + g._count, 0)

  return [...groups]
    .sort((a, b) => b._count - a._count)
    .slice(0, 10)
    .map((g) => ({
      referrer: g.referrer ?? 'Direct',
      count: g._count,
      percentage: percentage(g._count, total),
    }))
}

const FLAG_OFFSET = 127397

function countryCodeToFlag(code: string): string {
  return code
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(char.charCodeAt(0) + FLAG_OFFSET))
}

export interface TopCountry {
  country: string
  count: number
  percentage: number
  flag: string
}

export async function getTopCountries(siteId: string, from: Date, to: Date): Promise<TopCountry[]> {
  const groups = await prisma.event.groupBy({
    by: ['country'],
    where: { siteId, createdAt: { gte: from, lte: to } },
    _count: true,
  })

  const known = groups.filter((g): g is typeof g & { country: string } => Boolean(g.country))
  const total = known.reduce((sum, g) => sum + g._count, 0)

  return known
    .sort((a, b) => b._count - a._count)
    .slice(0, 10)
    .map((g) => ({
      country: g.country,
      count: g._count,
      percentage: percentage(g._count, total),
      flag: countryCodeToFlag(g.country),
    }))
}

export interface TimeseriesPoint {
  date: string
  count: number
}

export async function getTimeseries(siteId: string, from: Date, to: Date): Promise<TimeseriesPoint[]> {
  const events = await prisma.event.findMany({
    where: { siteId, type: 'PAGEVIEW', createdAt: { gte: from, lte: to } },
    select: { createdAt: true },
  })

  const counts = new Map<string, number>()
  for (const event of events) {
    const key = event.createdAt.toISOString().slice(0, 10)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  const result: TimeseriesPoint[] = []
  const cursor = new Date(from)
  cursor.setUTCHours(0, 0, 0, 0)
  const end = new Date(to)
  end.setUTCHours(0, 0, 0, 0)

  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10)
    result.push({ date: key, count: counts.get(key) ?? 0 })
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }

  return result
}

export const FREE_PLAN_EVENT_LIMIT = 10_000

export async function getMonthlyEventCount(siteId: string): Promise<number> {
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  return prisma.event.count({ where: { siteId, createdAt: { gte: startOfMonth } } })
}

export interface CustomEventSummary {
  name: string
  count: number
  lastSeen: Date
}

export async function getCustomEvents(siteId: string): Promise<CustomEventSummary[]> {
  const groups = await prisma.event.groupBy({
    by: ['name'],
    where: { siteId, type: 'CUSTOM' },
    _count: true,
    _max: { createdAt: true },
  })

  return [...groups]
    .sort((a, b) => b._count - a._count)
    .map((g) => ({ name: g.name, count: g._count, lastSeen: g._max.createdAt as Date }))
}
