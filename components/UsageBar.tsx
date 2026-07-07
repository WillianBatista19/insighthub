import { cn } from '@/lib/utils'

interface UsageBarProps {
  used: number
  limit: number
}

export function UsageBar({ used, limit }: UsageBarProps) {
  const percent = Math.min(100, Math.round((used / limit) * 100))
  const isNearLimit = percent >= 80

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-sm">
        <span>
          {used.toLocaleString()} / {limit.toLocaleString()} events used this month
        </span>
        <span className={cn('font-medium', isNearLimit && 'text-destructive')}>{percent}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full transition-all', isNearLimit ? 'bg-destructive' : 'bg-primary')}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
