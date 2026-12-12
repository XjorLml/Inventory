'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Couldn't load your products" error={error} reset={reset} />
}
