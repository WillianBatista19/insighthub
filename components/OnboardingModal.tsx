'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CopyButton } from '@/components/CopyButton'

const STORAGE_KEY = 'onboarding_done'

interface CreatedSite {
  id: string
  apiKey: string
}

export function OnboardingModal() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [site, setSite] = useState<CreatedSite | null>(null)

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      // Syncing from a browser-only API (localStorage) that isn't available during SSR,
      // so this can't be a lazy useState initializer without causing a hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpen(true)
    }
  }, [])

  async function handleCreateSite(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, domain }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong')
        toast.error(data.error ?? 'Something went wrong')
        return
      }

      setSite({ id: data.id, apiKey: data.apiKey })
      toast.success('Site created successfully')
      setStep(2)
    } catch {
      setError('Something went wrong')
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function handleComplete() {
    localStorage.setItem(STORAGE_KEY, 'true')
    setOpen(false)
    router.refresh()
  }

  const snippet = site
    ? `<script>window.__IH_KEY = '${site.apiKey}'</script>\n<script src="${window.location.origin}/tracker.js" async></script>`
    : ''

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent showClose={false}>
        {step === 1 && (
          <form onSubmit={handleCreateSite} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>Name your site</DialogTitle>
              <DialogDescription>Step 1 of 3 — tell us about the site you want to track.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="onboarding-name">Site name</Label>
              <Input
                id="onboarding-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="onboarding-domain">Domain</Label>
              <Input
                id="onboarding-domain"
                placeholder="example.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Continue'}
              </Button>
            </DialogFooter>
          </form>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>Install the snippet</DialogTitle>
              <DialogDescription>Step 2 of 3 — paste this into your site&apos;s HTML.</DialogDescription>
            </DialogHeader>
            <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">{snippet}</pre>
            <CopyButton text={snippet} className="self-start" />
            <DialogFooter>
              <Button onClick={() => setStep(3)}>Continue</Button>
            </DialogFooter>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>You&apos;re all set!</DialogTitle>
              <DialogDescription>
                Step 3 of 3 — your dashboard will start filling up as visitors arrive.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={handleComplete}>Go to dashboard</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
