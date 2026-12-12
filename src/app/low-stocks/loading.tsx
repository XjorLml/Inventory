import {
  LoadingScreen,
  PageHeaderSkeleton,
  ListSkeleton,
} from '@/components/patterns/skeletons'

export default function LowStocksLoading() {
  return (
    <LoadingScreen label="Loading low stock">
      <PageHeaderSkeleton />
      <ListSkeleton rows={4} trailing="pill" footer />
    </LoadingScreen>
  )
}
