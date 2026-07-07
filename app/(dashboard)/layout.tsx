import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { getUserSites } from '@/lib/sites'
import { getUserPlan } from '@/lib/users'
import { getMonthlyEventCount, FREE_PLAN_EVENT_LIMIT } from '@/lib/analytics'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { UsageWarningBanner } from '@/components/layout/UsageWarningBanner'
import { OnboardingModal } from '@/components/OnboardingModal'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession()
  if (!session?.user) {
    redirect('/login')
  }

  const [sites, plan] = await Promise.all([getUserSites(session.user.id), getUserPlan(session.user.id)])

  const usage =
    plan === 'FREE'
      ? await Promise.all(
          sites.map(async (site) => ({ name: site.name, count: await getMonthlyEventCount(site.id) }))
        )
      : []
  const sitesNearLimit = usage.filter((u) => u.count >= FREE_PLAN_EVENT_LIMIT * 0.9)

  return (
    <div className="flex h-screen">
      <Suspense fallback={<div className="w-56 shrink-0 border-r bg-sidebar" />}>
        <Sidebar sites={sites} />
      </Suspense>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <Suspense fallback={<div className="h-14 shrink-0 border-b" />}>
          <Header />
        </Suspense>
        <UsageWarningBanner sites={sitesNearLimit} limit={FREE_PLAN_EVENT_LIMIT} />
        <main className="flex-1 p-6">{children}</main>
      </div>
      <OnboardingModal />
    </div>
  )
}
