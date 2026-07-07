import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/session'
import { getUserSites } from '@/lib/sites'
import { getCustomEvents } from '@/lib/analytics'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'

interface EventsPageProps {
  searchParams: Promise<{ site?: string }>
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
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
          Create your first site to start tracking custom events.
        </p>
        <Link href="/settings" className={buttonVariants({})}>
          Create a site
        </Link>
      </div>
    )
  }

  const siteId = params.site && sites.some((s) => s.id === params.site) ? params.site : sites[0].id
  const events = await getCustomEvents(siteId)

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Custom events</CardTitle>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <EmptyEventsState />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 font-medium">Event name</th>
                  <th className="py-2 font-medium">Total count</th>
                  <th className="py-2 font-medium">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.name} className="border-b last:border-0">
                    <td className="py-2.5 font-medium">{event.name}</td>
                    <td className="py-2.5">{event.count.toLocaleString()}</td>
                    <td className="py-2.5 text-muted-foreground">
                      {event.lastSeen.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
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

function EmptyEventsState() {
  return (
    <div className="flex flex-col gap-3 py-8 text-sm">
      <p className="text-muted-foreground">
        No custom events tracked yet. Fire one from any page where the tracker snippet is installed:
      </p>
      <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">
        {"window.insightHub.track('signup_click')"}
      </pre>
    </div>
  )
}
