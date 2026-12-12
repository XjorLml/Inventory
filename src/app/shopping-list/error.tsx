'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function ShoppingListError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Couldn't load the shopping list" error={error} reset={reset} />
}
