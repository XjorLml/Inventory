import { Skeleton } from '@/components/ui/skeleton'
import {
  LoadingScreen,
  PageHeaderSkeleton,
  SearchSkeleton,
  ListSkeleton,
} from '@/components/patterns/skeletons'

export default function SettingsLoading() {
  return (
    <LoadingScreen label="Loading settings">
      <PageHeaderSkeleton count={false} />

      <div className="mb-6 rounded-card border bg-card p-4 shadow-card">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="mt-2 mb-3 h-4 w-56" />
        <Skeleton className="h-14 w-full rounded-[18px]" />
      </div>

      <Skeleton className="mb-6 h-14 w-full rounded-[18px]" />

      <PageHeaderSkeleton action />
      <SearchSkeleton />
      <ListSkeleton rows={4} trailing="actions" />
    </LoadingScreen>
  )
}
