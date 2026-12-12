'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Something went wrong" error={error} reset={reset} />
}
