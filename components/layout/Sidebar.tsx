'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { LayoutDashboard, FileText, Zap, Settings, ChevronDown, BarChart3 } from 'lucide-react'
import type { Site } from '@prisma/client'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/pages', label: 'Pages', icon: FileText },
  { href: '/events', label: 'Events', icon: Zap },
  { href: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  sites: Site[]
}

export function Sidebar({ sites }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentSiteId = searchParams.get('site')
  const currentSite = sites.find((s) => s.id === currentSiteId) ?? sites[0]

  function selectSite(siteId: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('site', siteId)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <aside className="flex h-full w-56 shrink-0 flex-col gap-6 border-r bg-sidebar p-4 text-sidebar-foreground">
      <div className="flex items-center gap-2 px-1">
        <BarChart3 className="size-5" />
        <span className="font-heading text-sm font-semibold">InsightHub</span>
      </div>

      {sites.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center justify-between rounded-lg border border-sidebar-border bg-sidebar px-2.5 py-1.5 text-sm font-medium hover:bg-sidebar-accent">
            <span className="truncate">{currentSite?.name}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {sites.map((site) => (
              <DropdownMenuItem key={site.id} onClick={() => selectSite(site.id)}>
                {site.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <nav className="flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
