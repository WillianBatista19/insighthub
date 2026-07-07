import geoip from 'geoip-lite'
import { EventType } from '@prisma/client'
import { prisma } from '@/lib/db'
import { FREE_PLAN_EVENT_LIMIT, getMonthlyEventCount } from '@/lib/analytics'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 60
const rateLimitMap = new Map<string, { count: number; windowStart: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, windowStart: now })
    return false
  }

  entry.count += 1
  return entry.count > RATE_LIMIT_MAX
}

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) return forwardedFor.split(',')[0].trim()

  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp

  return 'unknown'
}

function getCountryFromIp(ip: string): string | null {
  return geoip.lookup(ip)?.country ?? null
}

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, { status, headers: CORS_HEADERS })
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    if (isRateLimited(ip)) {
      return jsonResponse({ error: 'Too many requests' }, 429)
    }

    const { apiKey, type, name, url, referrer, sessionId } = await request.json()

    if (!apiKey || !type || !name || !url || !sessionId) {
      return jsonResponse({ error: 'Missing required fields' }, 400)
    }

    if (type !== 'PAGEVIEW' && type !== 'CUSTOM') {
      return jsonResponse({ error: 'Invalid event type' }, 400)
    }

    const site = await prisma.site.findUnique({
      where: { apiKey },
      include: { user: true },
    })

    if (!site) {
      return jsonResponse({ error: 'Site not found' }, 404)
    }

    if (site.user.plan === 'FREE') {
      const eventCountThisMonth = await getMonthlyEventCount(site.id)

      if (eventCountThisMonth >= FREE_PLAN_EVENT_LIMIT) {
        return jsonResponse({ error: 'Monthly event limit reached for FREE plan' }, 429)
      }
    }

    await prisma.event.create({
      data: {
        siteId: site.id,
        type: type as EventType,
        name,
        url,
        referrer: referrer || null,
        userAgent: request.headers.get('user-agent') || undefined,
        country: getCountryFromIp(ip),
        sessionId,
      },
    })

    return jsonResponse({ ok: true }, 200)
  } catch {
    return jsonResponse({ error: 'Something went wrong' }, 500)
  }
}
