import {
  LoadingScreen,
  PageHeaderSkeleton,
  ListSkeleton,
} from '@/components/patterns/skeletons'

export default function ShoppingListLoading() {
  return (
    <LoadingScreen label="Loading the shopping list">
      <PageHeaderSkeleton />
      <ListSkeleton rows={5} trailing="pill" footer />
    </LoadingScreen>
  )
}
