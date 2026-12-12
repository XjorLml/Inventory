'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function CategoriesError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Couldn't load your categories" error={error} reset={reset} />
}
