import { prisma } from '@/lib/db'
import { getServerSession } from '@/lib/session'

export async function GET() {
  const session = await getServerSession()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const sites = await prisma.site.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    })
    return Response.json(sites)
  } catch {
    return Response.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const session = await getServerSession()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { name, domain } = await request.json()

    if (!name || !domain) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const site = await prisma.site.create({
      data: { name, domain, userId: session.user.id },
    })

    return Response.json(site, { status: 201 })
  } catch {
    return Response.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
