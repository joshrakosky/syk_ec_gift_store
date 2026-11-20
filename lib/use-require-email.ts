'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { isAllowlistedEmail } from '@/lib/allowlist'
import { getUserEmail } from '@/lib/session'

/** Redirect to login unless a valid allowlisted email is in sessionStorage. */
export function useRequireEmail() {
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const stored = getUserEmail()
    if (!stored || !isAllowlistedEmail(stored)) {
      router.replace('/')
      return
    }
    setEmail(stored)
    setReady(true)
  }, [router])

  return { email, ready }
}
