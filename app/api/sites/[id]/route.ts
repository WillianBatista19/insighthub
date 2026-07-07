import { randomUUID } from 'crypto'
import { prisma } from '@/lib/db'
import { getServerSession } from '@/lib/session'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const site = await prisma.site.findFirst({ where: { id, userId: session.user.id } })
    if (!site) {
      return Response.json({ error: 'Site not found' }, { status: 404 })
    }

    const updated = await prisma.site.update({
      where: { id },
      data: { apiKey: randomUUID() },
    })

    return Response.json(updated)
  } catch {
    return Response.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const site = await prisma.site.findFirst({ where: { id, userId: session.user.id } })
    if (!site) {
      return Response.json({ error: 'Site not found' }, { status: 404 })
    }

    await prisma.$transaction([
      prisma.event.deleteMany({ where: { siteId: id } }),
      prisma.site.delete({ where: { id } }),
    ])

    return Response.json({ ok: true })
  } catch {
    return Response.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
