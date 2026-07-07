import { TriangleAlert } from 'lucide-react'

interface UsageWarningBannerProps {
  sites: { name: string; count: number }[]
  limit: number
}

export function UsageWarningBanner({ sites, limit }: UsageWarningBannerProps) {
  if (sites.length === 0) return null

  const names = sites.map((s) => s.name).join(', ')
  const verb = sites.length > 1 ? 'are' : 'is'

  return (
    <div className="flex items-center gap-2 border-b bg-destructive/10 px-6 py-2 text-sm text-destructive">
      <TriangleAlert className="size-4 shrink-0" />
      <span>
        {names} {verb} over 90% of the FREE plan&apos;s monthly event limit ({limit.toLocaleString()} events).
        Consider upgrading to PRO.
      </span>
    </div>
  )
}
