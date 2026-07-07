interface TopCountriesListProps {
  data: { country: string; count: number; percentage: number; flag: string }[]
}

export function TopCountriesList({ data }: TopCountriesListProps) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No data for this period.</p>
  }

  return (
    <div className="flex flex-col gap-3">
      {data.slice(0, 5).map((item) => (
        <div key={item.country} className="flex items-center gap-3">
          <span className="text-lg leading-none">{item.flag}</span>
          <span className="w-10 text-sm font-medium">{item.country}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-[var(--chart-4)]"
              style={{ width: `${item.percentage}%` }}
            />
          </div>
          <span className="w-12 shrink-0 text-right text-sm text-muted-foreground">{item.percentage}%</span>
        </div>
      ))}
    </div>
  )
}
