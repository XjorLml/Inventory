import {
  LoadingScreen,
  PageHeaderSkeleton,
  ListSkeleton,
} from '@/components/patterns/skeletons'

export default function CategoriesLoading() {
  return (
    <LoadingScreen label="Loading your categories">
      <PageHeaderSkeleton />
      <ListSkeleton rows={5} trailing="actions" />
    </LoadingScreen>
  )
}
