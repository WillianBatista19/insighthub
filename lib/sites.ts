import { prisma } from '@/lib/db'

export async function getUserSites(userId: string) {
  return prisma.site.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } })
}
