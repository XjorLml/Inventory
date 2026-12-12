'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function SettingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Couldn't load settings" error={error} reset={reset} />
}
