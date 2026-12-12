'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function LowStocksError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Couldn't load low stock" error={error} reset={reset} />
}
