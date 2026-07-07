import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { getUserSites } from '@/lib/sites'
import { getUserPlan } from '@/lib/users'
import { getMonthlyEventCount, FREE_PLAN_EVENT_LIMIT } from '@/lib/analytics'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CopyButton } from '@/components/CopyButton'
import { UsageBar } from '@/components/UsageBar'
import { RegenerateKeyButton } from '@/components/settings/RegenerateKeyButton'

interface SettingsPageProps {
  searchParams: Promise<{ site?: string }>
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const session = await getServerSession()
  if (!session?.user) {
    redirect('/login')
  }

  const params = await searchParams
  const sites = await getUserSites(session.user.id)

  if (sites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <h2 className="text-lg font-semibold">No sites yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Create your first site to see its install snippet and API key here.
        </p>
      </div>
    )
  }

  const siteId = params.site && sites.some((s) => s.id === params.site) ? params.site : sites[0].id
  const site = sites.find((s) => s.id === siteId)!
  const [plan, monthlyEventCount] = await Promise.all([
    getUserPlan(session.user.id),
    getMonthlyEventCount(site.id),
  ])

  const snippet = `<script>window.__IH_KEY = '${site.apiKey}'</script>\n<script src="${process.env.NEXTAUTH_URL}/tracker.js" async></script>`
  const maskedKey = `${site.apiKey.slice(0, 8)}${'•'.repeat(Math.max(0, site.apiKey.length - 8))}`

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Install snippet</CardTitle>
          <CardDescription>Paste this into {site.name}&apos;s HTML, right before &lt;/head&gt;.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">{snippet}</pre>
          <CopyButton text={snippet} className="self-start" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API key</CardTitle>
          <CardDescription>Identifies {site.name} to the tracker snippet.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <code className="rounded-md bg-muted px-2.5 py-1.5 text-sm">{maskedKey}</code>
          <RegenerateKeyButton siteId={site.id} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Current plan
            <Badge variant={plan === 'PRO' ? 'default' : 'secondary'}>{plan}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <UsageBar used={monthlyEventCount} limit={FREE_PLAN_EVENT_LIMIT} />
        </CardContent>
      </Card>
    </div>
  )
}
