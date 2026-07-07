import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { getUserSites } from '@/lib/sites'
import { getOverviewStats, getTopPages, getTopReferrers, getTimeseries, getTopCountries } from '@/lib/analytics'
import { StatsCard } from '@/components/charts/StatsCard'
import { VisitorsChart } from '@/components/charts/VisitorsChart'
import { TopPagesChart } from '@/components/charts/TopPagesChart'
import { ReferrersChart } from '@/components/charts/ReferrersChart'
import { TopCountriesList } from '@/components/charts/TopCountriesList'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'

const PERIOD_DAYS: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 }

function getDateRange(period: string) {
  const days = PERIOD_DAYS[period] ?? 30
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (days - 1))
  from.setHours(0, 0, 0, 0)
  return { from, to }
}

interface DashboardPageProps {
  searchParams: Promise<{ period?: string; site?: string }>
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await getServerSession()
  if (!session?.user) {
    redirect('/login')
  }

  const params = await searchParams
  const period = params.period ?? '30d'

  const sites = await getUserSites(session.user.id)

  if (sites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <h2 className="text-lg font-semibold">No sites yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Create your first site to start collecting analytics.
        </p>
        <Link href="/settings" className={buttonVariants({})}>
          Create a site
        </Link>
      </div>
    )
  }

  const siteId = params.site && sites.some((s) => s.id === params.site) ? params.site : sites[0].id

  const { from, to } = getDateRange(period)

  const [overview, timeseries, pages, referrers, countries] = await Promise.all([
    getOverviewStats(siteId, from, to),
    getTimeseries(siteId, from, to),
    getTopPages(siteId, from, to),
    getTopReferrers(siteId, from, to),
    getTopCountries(siteId, from, to),
  ])

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Pageviews" value={overview.totalPageviews.toLocaleString()} />
        <StatsCard label="Unique Visitors" value={overview.uniqueVisitors.toLocaleString()} />
        <StatsCard label="Bounce Rate" value={`${overview.bounceRate}%`} />
        <StatsCard label="Top Country" value={overview.topCountry ?? '—'} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Visitors over time</CardTitle>
        </CardHeader>
        <CardContent>
          <VisitorsChart data={timeseries} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top pages</CardTitle>
          </CardHeader>
          <CardContent>
            <TopPagesChart data={pages} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Traffic sources</CardTitle>
          </CardHeader>
          <CardContent>
            <ReferrersChart data={referrers} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top countries</CardTitle>
        </CardHeader>
        <CardContent>
          <TopCountriesList data={countries} />
        </CardContent>
      </Card>
    </div>
  )
}
