'use client'

import ErrorState from '@/components/patterns/ErrorState'

export default function AssistantError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ErrorState title="Couldn't load the assistant" error={error} reset={reset} />
}
