import {
  LoadingScreen,
  PageHeaderSkeleton,
  ChipsSkeleton,
  ListSkeleton,
} from '@/components/patterns/skeletons'

export default function HomeLoading() {
  return (
    <LoadingScreen label="Loading your stock list">
      <PageHeaderSkeleton action />
      <ChipsSkeleton />
      <ListSkeleton rows={6} trailing="stepper" />
    </LoadingScreen>
  )
}
