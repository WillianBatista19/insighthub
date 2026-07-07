'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface TopPagesChartProps {
  data: { url: string; count: number; percentage: number }[]
}

function truncateUrl(url: string, max = 22) {
  return url.length > max ? url.slice(0, max - 1) + '…' : url
}

export function TopPagesChart({ data }: TopPagesChartProps) {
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
          dataKey="url"
          tickFormatter={(url: string) => truncateUrl(url)}
          width={140}
          tickLine={false}
          axisLine={false}
          className="text-xs fill-foreground"
        />
        <Tooltip
          formatter={(value, _name, item) => [`${value} (${item.payload.percentage}%)`, 'Pageviews']}
          contentStyle={{
            background: 'var(--popover)',
            color: 'var(--popover-foreground)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8rem',
          }}
        />
        <Bar dataKey="count" fill="var(--chart-2)" radius={4} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function TopPagesChartSkeleton() {
  return <div className="h-[220px] w-full animate-pulse rounded-lg bg-muted" />
}
