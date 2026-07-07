'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function RegenerateKeyButton({ siteId }: { siteId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleRegenerate() {
    const confirmed = window.confirm(
      "Regenerate this site's API key? The old key will stop working immediately, and you'll need to update the tracker snippet on your site."
    )
    if (!confirmed) return

    setLoading(true)
    try {
      const res = await fetch(`/api/sites/${siteId}`, { method: 'PATCH' })
      if (res.ok) {
        toast.success('API key regenerated')
        router.refresh()
      } else {
        toast.error('Could not regenerate the API key')
      }
    } catch {
      toast.error('Could not regenerate the API key')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleRegenerate} disabled={loading}>
      <RefreshCw className="size-3.5" />
      {loading ? 'Regenerating...' : 'Regenerate key'}
    </Button>
  )
}
