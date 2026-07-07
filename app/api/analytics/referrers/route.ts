import { getServerSession } from '@/lib/session'
import { getAuthorizedSite, getTopReferrers, parseDateRange } from '@/lib/analytics'

export async function GET(request: Request) {
  const session = await getServerSession()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const siteId = searchParams.get('siteId')
  if (!siteId) {
    return Response.json({ error: 'Missing siteId' }, { status: 400 })
  }

  const range = parseDateRange(searchParams)
  if (!range) {
    return Response.json({ error: 'Missing or invalid from/to' }, { status: 400 })
  }

  try {
    const site = await getAuthorizedSite(session.user.id, siteId)
    if (!site) {
      return Response.json({ error: 'Site not found' }, { status: 404 })
    }

    const referrers = await getTopReferrers(siteId, range.from, range.to)
    return Response.json(referrers)
  } catch {
    return Response.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
