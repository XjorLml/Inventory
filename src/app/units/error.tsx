'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function UnitsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Couldn't load your units" error={error} reset={reset} />
}
