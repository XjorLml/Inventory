import { Skeleton } from '@/components/ui/skeleton'
import { LoadingScreen } from '@/components/patterns/skeletons'

export default function AssistantLoading() {
  return (
    <LoadingScreen label="Loading the assistant">
      <div className="mb-3 flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
        <Skeleton className="size-9 rounded-full" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>

      <div className="flex flex-col items-center py-10 text-center">
        <Skeleton className="size-14 rounded-2xl" />
        <Skeleton className="mt-4 h-5 w-48" />
        <Skeleton className="mt-2 h-4 w-56" />
        <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </LoadingScreen>
  )
}
