import {
  LoadingScreen,
  PageHeaderSkeleton,
  SearchSkeleton,
  ListSkeleton,
} from '@/components/patterns/skeletons'

export default function ProductsLoading() {
  return (
    <LoadingScreen label="Loading your products">
      <PageHeaderSkeleton action />
      <SearchSkeleton />
      <ListSkeleton rows={6} trailing="actions" />
    </LoadingScreen>
  )
}
