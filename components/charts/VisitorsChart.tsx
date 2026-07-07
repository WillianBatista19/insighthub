'use client'

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface VisitorsChartProps {
  data: { date: string; count: number }[]
}

function formatTick(date: string) {
  const d = new Date(`${date}T00:00:00Z`)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
}

export function VisitorsChart({ data }: VisitorsChartProps) {
  const tickInterval = Math.max(0, Math.ceil(data.length / 10) - 1)

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="visitorsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatTick}
          interval={tickInterval}
          tickLine={false}
          axisLine={false}
          className="text-xs fill-muted-foreground"
        />
        <YAxis
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          className="text-xs fill-muted-foreground"
          width={32}
        />
        <Tooltip
          labelFormatter={(label) => formatTick(label as string)}
          formatter={(value) => [value, 'Visitors']}
          contentStyle={{
            background: 'var(--popover)',
            color: 'var(--popover-foreground)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8rem',
          }}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="var(--chart-2)"
          strokeWidth={2}
          fill="url(#visitorsFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function VisitorsChartSkeleton() {
  return <div className="h-[280px] w-full animate-pulse rounded-lg bg-muted" />
}
