'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface ReferrersChartProps {
  data: { referrer: string; count: number; percentage: number }[]
}

function shortLabel(referrer: string) {
  if (referrer === 'Direct') return 'Direct'
  return referrer.replace(/^https?:\/\//, '').replace(/^www\./, '')
}

function ReferrerTick(props: { x?: string | number; y?: string | number; payload?: { value: string } }) {
  const label = shortLabel(props.payload?.value ?? '')
  const initial = label.charAt(0).toUpperCase()

  return (
    <foreignObject x={Number(props.x) - 148} y={Number(props.y) - 10} width={148} height={20}>
      <div className="flex h-5 items-center justify-end gap-1.5 text-xs text-foreground">
        <span className="truncate">{label}</span>
        <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium">
          {initial}
        </span>
      </div>
    </foreignObject>
  )
}

export function ReferrersChart({ data }: ReferrersChartProps) {
  const top5 = data.slice(0, 5)

  if (top5.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
        No data for this period.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={top5} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="referrer"
          tick={ReferrerTick}
          width={150}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          formatter={(value, _name, item) => [`${value} (${item.payload.percentage}%)`, 'Visits']}
          labelFormatter={(label) => shortLabel(String(label ?? ''))}
          contentStyle={{
            background: 'var(--popover)',
            color: 'var(--popover-foreground)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8rem',
          }}
        />
        <Bar dataKey="count" fill="var(--chart-3)" radius={4} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ReferrersChartSkeleton() {
  return <div className="h-[220px] w-full animate-pulse rounded-lg bg-muted" />
}
