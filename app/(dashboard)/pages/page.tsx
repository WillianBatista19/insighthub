import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { getUserSites } from '@/lib/sites'
import { getTopPages, getDateRangeForPeriod } from '@/lib/analytics'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'

interface PagesPageProps {
  searchParams: Promise<{ period?: string; site?: string }>
}

export default async function PagesPage({ searchParams }: PagesPageProps) {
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
  const { from, to } = getDateRangeForPeriod(period)
  const pages = await getTopPages(siteId, from, to)

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Top pages</CardTitle>
        </CardHeader>
        <CardContent>
          {pages.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No data for this period.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 font-medium">URL</th>
                  <th className="py-2 font-medium">Pageviews</th>
                  <th className="py-2 font-medium">% of total</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((page) => (
                  <tr key={page.url} className="border-b last:border-0">
                    <td className="py-2.5 font-medium">{page.url}</td>
                    <td className="py-2.5">{page.count.toLocaleString()}</td>
                    <td className="py-2.5 text-muted-foreground">{page.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
