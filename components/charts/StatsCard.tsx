import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type ChangeType = 'up' | 'down' | 'neutral'

interface StatsCardProps {
  label: string
  value: string | number
  change?: number
  changeType?: ChangeType
}

const changeStyles: Record<ChangeType, string> = {
  up: 'text-emerald-600 dark:text-emerald-500',
  down: 'text-destructive',
  neutral: 'text-muted-foreground',
}

const changeIcons: Record<ChangeType, typeof TrendingUp> = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
}

export function StatsCard({ label, value, change, changeType = 'neutral' }: StatsCardProps) {
  const Icon = changeIcons[changeType]

  return (
    <Card>
      <CardContent className="flex flex-col gap-1.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-2xl font-semibold tracking-tight">{value}</span>
        {change !== undefined && (
          <span className={cn('flex items-center gap-1 text-xs font-medium', changeStyles[changeType])}>
            <Icon className="size-3.5" />
            {Math.abs(change)}% vs previous period
          </span>
        )}
      </CardContent>
    </Card>
  )
}
