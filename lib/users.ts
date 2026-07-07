import { prisma } from '@/lib/db'

export async function getUserPlan(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } })
  return user?.plan ?? 'FREE'
}
